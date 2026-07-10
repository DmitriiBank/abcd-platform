import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PaymentProvider, Prisma, PurchaseStatus } from '@prisma/client';
import { PurchaseService } from './purchase.service';
import { PrismaService } from '../prisma/prisma.service';
import { StripeService } from './strip.service';

describe('PurchaseService', () => {
  let service: PurchaseService;
  let prisma: any;
  let tx: any;
  let stripe: { client: { webhooks: { constructEvent: jest.Mock } } };

  beforeEach(async () => {
    tx = {
      purchase: {
        findUnique: jest.fn(),
        create: jest.fn(),
        findFirst: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    prisma = {
      course: { findUnique: jest.fn() },
      purchase: { findMany: jest.fn() },
      $transaction: jest.fn((cb: any) => cb(tx)),
    };
    stripe = { client: { webhooks: { constructEvent: jest.fn() } } };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PurchaseService,
        { provide: PrismaService, useValue: prisma },
        { provide: StripeService, useValue: stripe },
      ],
    }).compile();

    service = module.get(PurchaseService);
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';
  });

  afterEach(() => jest.clearAllMocks());

  describe('createPurchaseSession', () => {
    const publishedPaidCourse = {
      id: 'c1',
      isFree: false,
      isPublished: true,
      price: 1000,
      title: 'Course',
    };

    it('throws ForbiddenException without a user', async () => {
      await expect(
        service.createPurchaseSession('', 'c1', 'key'),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('throws NotFoundException for an unpublished course', async () => {
      prisma.course.findUnique.mockResolvedValue({
        ...publishedPaidCourse,
        isPublished: false,
      });

      await expect(
        service.createPurchaseSession('u1', 'c1', 'key'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws BadRequestException for a free course', async () => {
      prisma.course.findUnique.mockResolvedValue({
        ...publishedPaidCourse,
        isFree: true,
      });

      await expect(
        service.createPurchaseSession('u1', 'c1', 'key'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('requires an idempotency key', async () => {
      prisma.course.findUnique.mockResolvedValue(publishedPaidCourse);

      await expect(
        service.createPurchaseSession('u1', 'c1', ''),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects an idempotency key owned by another user', async () => {
      prisma.course.findUnique.mockResolvedValue(publishedPaidCourse);
      tx.purchase.findUnique.mockResolvedValue({
        id: 'p1',
        userId: 'someone-else',
        status: PurchaseStatus.PENDING,
      });

      await expect(
        service.createPurchaseSession('u1', 'c1', 'key'),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('is idempotent for an already PAID purchase', async () => {
      prisma.course.findUnique.mockResolvedValue(publishedPaidCourse);
      tx.purchase.findUnique.mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: PurchaseStatus.PAID,
      });

      const result = await service.createPurchaseSession('u1', 'c1', 'key');

      expect(result).toMatchObject({
        purchaseId: 'p1',
        status: PurchaseStatus.PAID,
      });
      expect(tx.purchase.create).not.toHaveBeenCalled();
    });

    it('returns the existing PENDING session without creating a new one', async () => {
      prisma.course.findUnique.mockResolvedValue(publishedPaidCourse);
      tx.purchase.findUnique.mockResolvedValue({
        id: 'p1',
        userId: 'u1',
        status: PurchaseStatus.PENDING,
      });

      const result = await service.createPurchaseSession('u1', 'c1', 'key');

      expect(result.status).toBe(PurchaseStatus.PENDING);
      expect(tx.purchase.create).not.toHaveBeenCalled();
    });

    it('creates a new pending purchase', async () => {
      prisma.course.findUnique.mockResolvedValue(publishedPaidCourse);
      tx.purchase.findUnique.mockResolvedValue(null);
      tx.purchase.create.mockResolvedValue({
        id: 'p-new',
        status: PurchaseStatus.PENDING,
        amount: 1000,
        currency: 'USD',
        courseId: 'c1',
        createdAt: new Date(),
      });

      const result = await service.createPurchaseSession('u1', 'c1', 'key');

      expect(result).toMatchObject({
        purchaseId: 'p-new',
        status: PurchaseStatus.PENDING,
        amount: 1000,
      });
    });

    it('translates a P2002 race into a ConflictException', async () => {
      prisma.course.findUnique.mockResolvedValue(publishedPaidCourse);
      tx.purchase.findUnique.mockResolvedValue(null);
      tx.purchase.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('dup', {
          code: 'P2002',
          clientVersion: '5',
        }),
      );

      await expect(
        service.createPurchaseSession('u1', 'c1', 'key'),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('confirmPayment', () => {
    const body = Buffer.from('{}');

    it('throws BadRequestException on an invalid signature', async () => {
      stripe.client.webhooks.constructEvent.mockImplementation(() => {
        throw new Error('bad sig');
      });

      await expect(service.confirmPayment(body, 'sig')).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('acknowledges events that are not checkout.session.completed', async () => {
      stripe.client.webhooks.constructEvent.mockReturnValue({
        type: 'payment_intent.created',
      });

      await expect(service.confirmPayment(body, 'sig')).resolves.toEqual({
        received: true,
      });
    });

    it('is idempotent when the purchase is already PAID', async () => {
      stripe.client.webhooks.constructEvent.mockReturnValue({
        type: 'checkout.session.completed',
        data: { object: { id: 'evt_1', metadata: { purchaseId: 'p1' } } },
      });
      tx.purchase.findUnique.mockResolvedValue({
        id: 'p1',
        status: PurchaseStatus.PAID,
      });

      await expect(service.confirmPayment(body, 'sig')).resolves.toEqual({
        ok: true,
      });
      expect(tx.purchase.updateMany).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the purchase is missing', async () => {
      stripe.client.webhooks.constructEvent.mockReturnValue({
        type: 'checkout.session.completed',
        data: { object: { id: 'evt_1', metadata: { purchaseId: 'missing' } } },
      });
      tx.purchase.findUnique.mockResolvedValue(null);

      await expect(service.confirmPayment(body, 'sig')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('rejects a provider payment id already tied to another purchase', async () => {
      stripe.client.webhooks.constructEvent.mockReturnValue({
        type: 'checkout.session.completed',
        data: { object: { id: 'evt_1', metadata: { purchaseId: 'p1' } } },
      });
      tx.purchase.findUnique.mockResolvedValue({
        id: 'p1',
        status: PurchaseStatus.PENDING,
      });
      tx.purchase.findFirst.mockResolvedValue({ id: 'p-other' });

      await expect(service.confirmPayment(body, 'sig')).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it('marks a pending purchase as PAID', async () => {
      stripe.client.webhooks.constructEvent.mockReturnValue({
        type: 'checkout.session.completed',
        data: { object: { id: 'evt_1', metadata: { purchaseId: 'p1' } } },
      });
      tx.purchase.findUnique
        .mockResolvedValueOnce({ id: 'p1', status: PurchaseStatus.PENDING })
        .mockResolvedValueOnce({ id: 'p1', status: PurchaseStatus.PAID });
      tx.purchase.findFirst.mockResolvedValue(null);
      tx.purchase.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.confirmPayment(body, 'sig');

      expect(tx.purchase.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'p1', status: PurchaseStatus.PENDING },
          data: expect.objectContaining({
            status: PurchaseStatus.PAID,
            provider: PaymentProvider.STRIPE,
          }),
        }),
      );
      expect(result).toMatchObject({ status: PurchaseStatus.PAID });
    });

    it('throws when the conditional update affects no rows', async () => {
      stripe.client.webhooks.constructEvent.mockReturnValue({
        type: 'checkout.session.completed',
        data: { object: { id: 'evt_1', metadata: { purchaseId: 'p1' } } },
      });
      tx.purchase.findUnique.mockResolvedValue({
        id: 'p1',
        status: PurchaseStatus.PENDING,
      });
      tx.purchase.findFirst.mockResolvedValue(null);
      tx.purchase.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.confirmPayment(body, 'sig')).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('getMyPurchases', () => {
    it('throws ForbiddenException without a user', async () => {
      await expect(service.getMyPurchases('')).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });

    it('returns the caller purchases ordered by createdAt desc', async () => {
      prisma.purchase.findMany.mockResolvedValue([{ id: 'p1' }]);

      await expect(service.getMyPurchases('u1')).resolves.toEqual([
        { id: 'p1' },
      ]);
      expect(prisma.purchase.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'u1' },
          orderBy: { createdAt: 'desc' },
        }),
      );
    });
  });
});

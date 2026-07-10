import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentProvider, Prisma, PurchaseStatus } from '@prisma/client';
import { StripeService } from './strip.service';

type ConfirmPayload = {
  purchaseId: string;
  status: PurchaseStatus;
  providerPaymentId: string;
  provider: PaymentProvider;
};

@Injectable()
export class PurchaseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeService: StripeService,
  ) {}

  async createPurchaseSession(
    userId: string,
    courseId: string,
    idempotencyKey: string,
  ) {
    if (!userId) throw new ForbiddenException('Unauthorized');

    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        isFree: true,
        isPublished: true,
        price: true,
        title: true,
      },
    });

    if (!course || !course.isPublished)
      throw new NotFoundException('Course not found');

    if (course.isFree || course.price === 0) {
      throw new BadRequestException('Course is free');
    }

    return this.prisma.$transaction(async (tx) => {
      if (!idempotencyKey)
        throw new BadRequestException('idempotencyKey required');
      const existingPurchase = await tx.purchase.findUnique({
        where: { idempotencyKey },
      });

      if (existingPurchase && existingPurchase.userId !== userId) {
        throw new ConflictException('Invalid idempotency key');
      }

      if (existingPurchase?.status === PurchaseStatus.PAID) {
        return {
          purchaseId: existingPurchase.id,
          status: existingPurchase.status,
          message: 'You have already purchased this course',
        };
      }

      if (existingPurchase?.status === PurchaseStatus.PENDING) {
        return {
          purchaseId: existingPurchase.id,
          status: existingPurchase.status,
          message:
            'Payment session already exists. Please complete the payment.',
        };
      }

      try {
        const purchase = await tx.purchase.create({
          data: {
            userId,
            courseId,
            idempotencyKey,
            amount: course.price,
            currency: 'USD',
            status: PurchaseStatus.PENDING,
            provider: PaymentProvider.OTHER,
          },
          select: {
            id: true,
            status: true,
            amount: true,
            currency: true,
            courseId: true,
            createdAt: true,
          },
        });
        return {
          purchaseId: purchase.id,
          status: purchase.status,
          amount: purchase.amount,
          currency: purchase.currency,
        };
      } catch (e) {
        if (
          e instanceof Prisma.PrismaClientKnownRequestError &&
          e.code === 'P2002'
        ) {
          throw new ConflictException('Purchase already exists');
        }
        throw e;
      }
    });
  }

  async confirmPayment(rawBody: Buffer, signature: string) {
    let event: Stripe.Event;

    try {
      const stripe = this.stripeService.client;
      event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!,
      );
    } catch {
      throw new BadRequestException('Invalid signature');
    }

    if (event.type !== 'checkout.session.completed') {
      return { received: true };
    }

    const data = event.data.object;

    const payload: ConfirmPayload = {
      purchaseId: data.metadata?.purchaseId ?? '',
      providerPaymentId: data.id,
      provider: PaymentProvider.STRIPE,
      status: PurchaseStatus.PAID,
    };

    return this.prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.findUnique({
        where: { id: payload.purchaseId },
      });

      if (!purchase) {
        throw new NotFoundException('Purchase not found');
      }

      // idempotency
      if (purchase.status === PurchaseStatus.PAID) {
        return { ok: true };
      }

      const existing = await tx.purchase.findFirst({
        where: {
          providerPaymentId: payload.providerPaymentId,
        },
      });

      if (existing && existing.id !== payload.purchaseId) {
        throw new ConflictException('Payment already processed');
      }

      const updated = await tx.purchase.updateMany({
        where: {
          id: payload.purchaseId,
          status: PurchaseStatus.PENDING,
        },
        data: {
          status: PurchaseStatus.PAID,
          providerPaymentId: payload.providerPaymentId,
          provider: payload.provider,
          paidAt: new Date(),
        },
      });

      if (updated.count === 0) {
        throw new BadRequestException(
          'Purchase already processed or invalid state',
        );
      }
      return tx.purchase.findUnique({
        where: { id: payload.purchaseId },
      });
    });
  }

  async getMyPurchases(userId: string) {
    if (!userId) throw new ForbiddenException('Unauthorized');

    return this.prisma.purchase.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        status: true,
        amount: true,
        currency: true,
        createdAt: true,
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            description: true,
            price: true,
            isFree: true,
          },
        },
      },
    });
  }
}

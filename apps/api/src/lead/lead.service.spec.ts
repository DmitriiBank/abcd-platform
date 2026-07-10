import { Test, TestingModule } from '@nestjs/testing';
import { LeadStatus } from '@prisma/client';
import { LeadService } from './lead.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationService } from '../notification/notification.service';

describe('LeadService', () => {
  let service: LeadService;
  let prisma: {
    lead: { create: jest.Mock; findMany: jest.Mock; update: jest.Mock };
  };
  let notification: { leadCreated: jest.Mock };

  beforeEach(async () => {
    prisma = {
      lead: { create: jest.fn(), findMany: jest.fn(), update: jest.fn() },
    };
    notification = { leadCreated: jest.fn().mockResolvedValue(undefined) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeadService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationService, useValue: notification },
      ],
    }).compile();

    service = module.get(LeadService);
  });

  afterEach(() => jest.clearAllMocks());

  it('persists a valid lead and triggers notification', async () => {
    const lead = { id: 'l1', status: LeadStatus.NEW };
    prisma.lead.create.mockResolvedValue(lead);

    const result = await service.create({
      name: 'Ivan',
      contact: 'ivan@test.com',
      source: 'site_contact_form',
    } as never);

    expect(prisma.lead.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: 'Ivan',
        contact: 'ivan@test.com',
        source: 'site_contact_form',
      }),
    });
    expect(notification.leadCreated).toHaveBeenCalledWith(lead);
    expect(result).toEqual({
      id: 'l1',
      status: LeadStatus.NEW,
      accepted: true,
    });
  });

  it('defaults source to "site" when omitted', async () => {
    prisma.lead.create.mockResolvedValue({ id: 'l1', status: LeadStatus.NEW });

    await service.create({ name: 'A', contact: 'a@b.c' } as never);

    expect(prisma.lead.create.mock.calls[0][0].data.source).toBe('site');
  });

  it('drops a honeypot submission without storing or notifying', async () => {
    const result = await service.create({
      name: 'Bot',
      contact: 'bot@spam.com',
      company: 'SpamInc',
    } as never);

    expect(prisma.lead.create).not.toHaveBeenCalled();
    expect(notification.leadCreated).not.toHaveBeenCalled();
    expect(result).toMatchObject({ id: null, accepted: true });
  });

  it('list filters by status when provided', async () => {
    prisma.lead.findMany.mockResolvedValue([]);

    await service.list(LeadStatus.NEW);

    expect(prisma.lead.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { status: LeadStatus.NEW } }),
    );
  });

  it('list without status returns all', async () => {
    prisma.lead.findMany.mockResolvedValue([]);

    await service.list();

    expect(prisma.lead.findMany.mock.calls[0][0].where).toEqual({});
  });
});

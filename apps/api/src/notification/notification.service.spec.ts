import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { Lead, LeadStatus } from '@prisma/client';
import { NotificationService } from './notification.service';
import { MailService } from './mail.service';
import { TelegramService } from '../integrations/telegram/telegram.service';

function buildLead(over: Partial<Lead> = {}): Lead {
  return {
    id: 'l1',
    name: 'Ivan',
    contact: 'ivan@test.com',
    message: 'hi',
    source: 'site',
    status: LeadStatus.NEW,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...over,
  };
}

describe('NotificationService', () => {
  let service: NotificationService;
  let mail: { send: jest.Mock };
  let telegram: { notifyAdmin: jest.Mock };
  let config: { get: jest.Mock };

  beforeEach(async () => {
    mail = { send: jest.fn().mockResolvedValue(true) };
    telegram = { notifyAdmin: jest.fn().mockResolvedValue(true) };
    config = { get: jest.fn().mockReturnValue(undefined) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        { provide: ConfigService, useValue: config },
        { provide: MailService, useValue: mail },
        { provide: TelegramService, useValue: telegram },
      ],
    }).compile();

    service = module.get(NotificationService);
  });

  afterEach(() => jest.clearAllMocks());

  it('notifies admin via Telegram and sends an acknowledgement email', async () => {
    await service.leadCreated(buildLead({ contact: 'ivan@test.com' }));

    expect(telegram.notifyAdmin).toHaveBeenCalledTimes(1);
    // acknowledgement email to the (email) contact
    expect(mail.send).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'ivan@test.com' }),
    );
  });

  it('emails the admin when ADMIN_EMAIL is configured', async () => {
    config.get.mockImplementation((k: string) =>
      k === 'ADMIN_EMAIL' ? 'admin@site.ru' : undefined,
    );

    await service.leadCreated(buildLead({ contact: '@telegram_handle' }));

    expect(mail.send).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'admin@site.ru' }),
    );
  });

  it('does not send an acknowledgement when the contact is not an email', async () => {
    await service.leadCreated(buildLead({ contact: '+7 999 000-00-00' }));

    // no ADMIN_EMAIL configured and contact is not an email → no mail at all
    expect(mail.send).not.toHaveBeenCalled();
    expect(telegram.notifyAdmin).toHaveBeenCalled();
  });

  it('never throws even if an adapter rejects', async () => {
    telegram.notifyAdmin.mockRejectedValue(new Error('tg down'));
    mail.send.mockRejectedValue(new Error('mail down'));

    await expect(service.leadCreated(buildLead())).resolves.toBeUndefined();
  });
});

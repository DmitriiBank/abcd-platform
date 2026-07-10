import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Lead } from '@prisma/client';
import { MailService } from './mail.service';
import { TelegramService } from '../integrations/telegram/telegram.service';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Single seam for domain events → notifications (email + Telegram). Later this
 * can publish to a queue instead of calling adapters inline.
 */
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly mail: MailService,
    private readonly telegram: TelegramService,
  ) {}

  /** Fire-and-forget: never let notification failures break the request. */
  async leadCreated(lead: Lead): Promise<void> {
    try {
      await Promise.allSettled([
        this.notifyAdminOfLead(lead),
        this.acknowledgeLead(lead),
      ]);
    } catch (e) {
      this.logger.error(
        `[notify:lead] failed for ${lead.id}`,
        e instanceof Error ? e.stack : String(e),
      );
    }
  }

  private async notifyAdminOfLead(lead: Lead): Promise<void> {
    const summary =
      `🔔 Новая заявка\n` +
      `Имя: ${lead.name}\n` +
      `Контакт: ${lead.contact}\n` +
      `Источник: ${lead.source}\n` +
      (lead.message ? `Комментарий: ${lead.message}\n` : '');

    await this.telegram.notifyAdmin(summary);

    const adminEmail = this.config.get<string>('ADMIN_EMAIL');
    if (adminEmail) {
      await this.mail.send({
        to: adminEmail,
        subject: `Новая заявка: ${lead.name}`,
        text: summary,
      });
    }
  }

  private async acknowledgeLead(lead: Lead): Promise<void> {
    // Only send an acknowledgement if the contact looks like an email.
    if (!EMAIL_RE.test(lead.contact)) return;
    await this.mail.send({
      to: lead.contact,
      subject: 'Заявка получена',
      text:
        `Здравствуйте, ${lead.name}!\n\n` +
        `Мы получили вашу заявку и свяжемся с вами в ближайшее время.\n`,
    });
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
};

/**
 * Email delivery via Resend. If RESEND_API_KEY is not configured the service
 * degrades to logging only, so the app runs without mail credentials.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly apiKey?: string;
  private readonly from: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.get<string>('RESEND_API_KEY');
    this.from = this.config.get<string>('EMAIL_FROM') ?? 'noreply@example.com';
  }

  get enabled(): boolean {
    return Boolean(this.apiKey);
  }

  async send(msg: MailMessage): Promise<boolean> {
    if (!this.enabled) {
      this.logger.log(`[mail:skipped] to=${msg.to} subject="${msg.subject}"`);
      return false;
    }
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: this.from,
          to: msg.to,
          subject: msg.subject,
          text: msg.text,
        }),
      });
      if (!res.ok) {
        this.logger.error(`[mail:failed] status=${res.status} to=${msg.to}`);
        return false;
      }
      return true;
    } catch (e) {
      this.logger.error(
        `[mail:error] to=${msg.to}`,
        e instanceof Error ? e.stack : String(e),
      );
      return false;
    }
  }
}

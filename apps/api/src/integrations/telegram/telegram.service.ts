import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Telegram Bot API delivery. Degrades to logging when TELEGRAM_BOT_TOKEN or
 * TELEGRAM_ADMIN_CHAT_ID are absent, so the app runs without bot credentials.
 */
@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly token?: string;
  private readonly adminChatId?: string;

  constructor(private readonly config: ConfigService) {
    this.token = this.config.get<string>('TELEGRAM_BOT_TOKEN');
    this.adminChatId = this.config.get<string>('TELEGRAM_ADMIN_CHAT_ID');
  }

  get enabled(): boolean {
    return Boolean(this.token && this.adminChatId);
  }

  /** Send a message to the configured admin chat. */
  async notifyAdmin(text: string): Promise<boolean> {
    if (!this.enabled) {
      this.logger.log(`[telegram:skipped] ${text.split('\n')[0]}`);
      return false;
    }
    try {
      const res = await fetch(
        `https://api.telegram.org/bot${this.token}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: this.adminChatId,
            text,
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          }),
        },
      );
      if (!res.ok) {
        this.logger.error(`[telegram:failed] status=${res.status}`);
        return false;
      }
      return true;
    } catch (e) {
      this.logger.error(
        '[telegram:error]',
        e instanceof Error ? e.stack : String(e),
      );
      return false;
    }
  }
}

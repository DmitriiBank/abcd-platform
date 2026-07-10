import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

@ApiExcludeController()
@Controller('integrations/telegram')
export class TelegramController {
  constructor(private readonly config: ConfigService) {}

  /**
   * Telegram calls this with the secret configured via setWebhook. We only
   * verify the secret and acknowledge — no bot commands are handled yet.
   */
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  webhook(
    @Headers('x-telegram-bot-api-secret-token') secret: string,
    @Body() _update: unknown,
  ) {
    const expected = this.config.get<string>('TELEGRAM_WEBHOOK_SECRET');
    if (expected && secret !== expected) {
      throw new UnauthorizedException('Invalid webhook secret');
    }
    return { ok: true };
  }
}

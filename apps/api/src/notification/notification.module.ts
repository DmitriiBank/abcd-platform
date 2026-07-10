import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { NotificationService } from './notification.service';
import { TelegramModule } from '../integrations/telegram/telegram.module';

@Module({
  imports: [TelegramModule],
  providers: [MailService, NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}

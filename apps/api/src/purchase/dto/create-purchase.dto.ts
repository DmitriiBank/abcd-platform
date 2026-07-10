import { PaymentProvider } from '@prisma/client';

export class WebhookDto {
  purchaseId: string;
  providerPaymentId: string;
  provider: PaymentProvider;
}

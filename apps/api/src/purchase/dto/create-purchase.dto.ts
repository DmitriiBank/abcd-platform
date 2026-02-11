export class CreatePurchaseDto {
    provider: 'STRIPE' | 'PAYPAL' | 'CLOUDPAYMENTS' | 'OTHER';
    currency?: string; // ILS/USD/RUB
}
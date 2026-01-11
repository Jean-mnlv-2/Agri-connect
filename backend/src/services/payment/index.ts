import { MTNMoMoService } from './mtn-momo.service';
import { OrangeMoneyService } from './orange-money.service';
import { PaymentProvider } from './types';

export function getPaymentProvider(method: string): PaymentProvider {
  switch (method) {
    case 'MOBILE_MONEY_MTN':
      return new MTNMoMoService();
    case 'MOBILE_MONEY_ORANGE':
      return new OrangeMoneyService();
    default:
      throw new Error(`Unsupported payment method: ${method}`);
  }
}

export * from './types';
export { MTNMoMoService } from './mtn-momo.service';
export { OrangeMoneyService } from './orange-money.service';

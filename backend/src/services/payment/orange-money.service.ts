import { env } from '../../config/env';
import {
  PaymentProvider,
  PaymentInitParams,
  PaymentInitResponse,
  PaymentStatus,
  RefundResponse,
} from './types';
import { randomUUID } from 'crypto';

export class OrangeMoneyService implements PaymentProvider {
  private baseUrl: string;
  private apiKey: string;
  private clientSecret: string;
  private merchantKey: string;

  constructor() {
    this.baseUrl = env.ORANGE_API_URL || 'https://api.orange.com';
    this.apiKey = env.ORANGE_API_KEY || '';
    this.clientSecret = env.ORANGE_CLIENT_SECRET || '';
    this.merchantKey = env.ORANGE_MERCHANT_KEY || '';
  }

  private async getOAuthToken(): Promise<string> {
    try {
      const authString = Buffer.from(`${this.apiKey}:${this.clientSecret}`).toString('base64');

      const response = await fetch(`${this.baseUrl}/oauth/v3/token`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authString}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
      });

      if (!response.ok) {
        throw new Error(`Failed to get OAuth token: ${response.statusText}`);
      }

      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error('Orange Money - Error getting OAuth token:', error);
      throw error;
    }
  }

  async initiate(params: PaymentInitParams): Promise<PaymentInitResponse> {
    try {
      const token = await this.getOAuthToken();
      const referenceId = randomUUID();
      const country = this.getCountryFromCurrency(params.currency);

      const response = await fetch(
        `${this.baseUrl}/orange-money-webpay/${country}/v1/webpayment`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            merchant_key: this.merchantKey,
            currency: params.currency,
            order_id: params.orderId,
            amount: params.amount,
            return_url: params.callbackUrl,
            cancel_url: params.callbackUrl,
            notif_url: params.callbackUrl,
            lang: 'fr',
            reference: referenceId,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to initiate payment: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        success: true,
        transactionId: data.pay_token || referenceId,
        referenceId,
        status: 'PENDING',
        message: 'Payment request created. Please check your phone to confirm the transaction.',
      };
    } catch (error) {
      console.error('Orange Money - Error initiating payment:', error);
      return {
        success: false,
        transactionId: '',
        referenceId: '',
        status: 'PENDING',
        message: error instanceof Error ? error.message : 'Payment initiation failed',
      };
    }
  }

  async checkStatus(transactionId: string): Promise<PaymentStatus> {
    try {
      const token = await this.getOAuthToken();
      const country = 'cm';

      const response = await fetch(
        `${this.baseUrl}/orange-money-webpay/${country}/v1/webpayment/${transactionId}/status`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to check payment status: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        transactionId,
        status: this.mapOrangeStatus(data.status),
        amount: data.amount,
        currency: data.currency,
        reason: data.message,
      };
    } catch (error) {
      console.error('Orange Money - Error checking payment status:', error);
      return {
        transactionId,
        status: 'FAILED',
        reason: error instanceof Error ? error.message : 'Status check failed',
      };
    }
  }

  async refund(transactionId: string, amount?: number): Promise<RefundResponse> {
    console.warn('Orange Money - Refunds not supported by this provider');
    return {
      success: false,
      transactionId,
      refundId: '',
      status: 'FAILED',
      message: 'Refund not supported by Orange Money',
    };
  }

  private mapOrangeStatus(
    orangeStatus: string
  ): 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED' {
    switch (orangeStatus?.toLowerCase()) {
      case 'success':
      case 'successful':
      case 'completed':
        return 'SUCCESSFUL';
      case 'failed':
      case 'error':
        return 'FAILED';
      case 'cancelled':
      case 'canceled':
        return 'CANCELLED';
      case 'pending':
      case 'initiated':
        return 'PENDING';
      default:
        return 'FAILED';
    }
  }

  private getCountryFromCurrency(currency: string): string {
    const currencyMap: { [key: string]: string } = {
      XAF: 'cm',
      XOF: 'sn',
      GNF: 'gn',
      USD: 'ci',
    };
    return currencyMap[currency] || 'cm';
  }
}

import { env } from '../../config/env';
import {
  PaymentProvider,
  PaymentInitParams,
  PaymentInitResponse,
  PaymentStatus,
  RefundResponse,
} from './types';
import { randomUUID } from 'crypto';

export class MTNMoMoService implements PaymentProvider {
  private baseUrl: string;
  private subscriptionKey: string;
  private environment: string;
  private apiUser: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = env.MTN_API_URL || 'https://sandbox.momodeveloper.mtn.com';
    this.subscriptionKey = env.MTN_SUBSCRIPTION_KEY || '';
    this.environment = env.MTN_ENVIRONMENT || 'sandbox';
    this.apiUser = env.MTN_API_USER || '';
    this.apiKey = env.MTN_API_KEY || '';
  }

  private async getAccessToken(): Promise<string> {
    try {
      const authString = Buffer.from(`${this.apiUser}:${this.apiKey}`).toString('base64');

      const response = await fetch(`${this.baseUrl}/collection/token/`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authString}`,
          'Ocp-Apim-Subscription-Key': this.subscriptionKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get access token: ${response.statusText}`);
      }

      const data = await response.json();
      return data.access_token;
    } catch (error) {
      console.error('MTN MoMo - Error getting access token:', error);
      throw error;
    }
  }

  async initiate(params: PaymentInitParams): Promise<PaymentInitResponse> {
    try {
      const accessToken = await this.getAccessToken();
      const referenceId = randomUUID();

      const response = await fetch(`${this.baseUrl}/collection/v1_0/requesttopay`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Reference-Id': referenceId,
          'X-Target-Environment': this.environment,
          'Ocp-Apim-Subscription-Key': this.subscriptionKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: params.amount.toString(),
          currency: params.currency,
          externalId: params.orderId,
          payer: {
            partyIdType: 'MSISDN',
            partyId: params.phoneNumber.replace(/\+/g, ''),
          },
          payerMessage: params.description,
          payeeNote: `AgriConnect order payment - ${params.orderId}`,
        }),
      });

      if (response.status === 202) {
        return {
          success: true,
          transactionId: referenceId,
          referenceId,
          status: 'PENDING',
          message: 'Payment request sent. Please check your phone to confirm the transaction.',
        };
      }

      throw new Error(`Failed to initiate payment: ${response.statusText}`);
    } catch (error) {
      console.error('MTN MoMo - Error initiating payment:', error);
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
      const accessToken = await this.getAccessToken();

      const response = await fetch(
        `${this.baseUrl}/collection/v1_0/requesttopay/${transactionId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Target-Environment': this.environment,
            'Ocp-Apim-Subscription-Key': this.subscriptionKey,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to check payment status: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        transactionId,
        status: this.mapMTNStatus(data.status),
        amount: parseFloat(data.amount),
        currency: data.currency,
        payer: {
          phoneNumber: data.payer?.partyId || '',
        },
        reason: data.reason,
      };
    } catch (error) {
      console.error('MTN MoMo - Error checking payment status:', error);
      return {
        transactionId,
        status: 'FAILED',
        reason: error instanceof Error ? error.message : 'Status check failed',
      };
    }
  }

  async refund(transactionId: string, amount?: number): Promise<RefundResponse> {
    try {
      const accessToken = await this.getAccessToken();
      const refundId = randomUUID();

      const response = await fetch(`${this.baseUrl}/collection/v1_0/refund`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Reference-Id': refundId,
          'X-Target-Environment': this.environment,
          'Ocp-Apim-Subscription-Key': this.subscriptionKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount?.toString(),
          currency: 'XAF',
          externalId: transactionId,
          payerMessage: 'Refund for order',
          payeeNote: 'AgriConnect refund',
        }),
      });

      if (response.status === 202) {
        return {
          success: true,
          transactionId,
          refundId,
          status: 'PENDING',
          message: 'Refund request submitted',
        };
      }

      throw new Error(`Failed to process refund: ${response.statusText}`);
    } catch (error) {
      console.error('MTN MoMo - Error processing refund:', error);
      return {
        success: false,
        transactionId,
        refundId: '',
        status: 'FAILED',
        message: error instanceof Error ? error.message : 'Refund failed',
      };
    }
  }

  private mapMTNStatus(
    mtnStatus: string
  ): 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED' {
    switch (mtnStatus?.toLowerCase()) {
      case 'successful':
        return 'SUCCESSFUL';
      case 'failed':
        return 'FAILED';
      case 'pending':
        return 'PENDING';
      default:
        return 'FAILED';
    }
  }

  private generateUUID(): string {
    return randomUUID();
  }
}

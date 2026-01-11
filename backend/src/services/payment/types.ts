export interface PaymentProvider {
  initiate(params: PaymentInitParams): Promise<PaymentInitResponse>;
  checkStatus(transactionId: string): Promise<PaymentStatus>;
  refund(transactionId: string, amount?: number): Promise<RefundResponse>;
}

export interface PaymentInitParams {
  amount: number;
  currency: string;
  phoneNumber: string;
  orderId: string;
  description: string;
  callbackUrl: string;
}

export interface PaymentInitResponse {
  success: boolean;
  transactionId: string;
  referenceId: string;
  status: 'PENDING' | 'INITIATED';
  message?: string;
}

export interface PaymentStatus {
  transactionId: string;
  status: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED';
  amount?: number;
  currency?: string;
  payer?: {
    phoneNumber: string;
    name?: string;
  };
  reason?: string;
}

export interface RefundResponse {
  success: boolean;
  transactionId: string;
  refundId: string;
  status: string;
  message?: string;
}

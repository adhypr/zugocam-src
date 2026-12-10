export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "EXPIRED"
  | "REFUNDED";

export type PaymentProvider =
  | "MANUAL"
  | "MIDTRANS";

export interface CreatePaymentPayload {
  orderId: string;
}

export interface PaymentResponse {
  paymentId: string;
  orderId: string;
  amount: string;
  snapToken: string;
  redirectUrl: string;
}

export interface PaymentStatusInfo {
  status: PaymentStatus;
  paymentMethod?: string | null;
  transactionId?: string | null;
  paidAt?: string | null;
  expiredAt?: string | null;
}

export interface PaymentResult {
  orderId: string;
  orderNumber: string;
  paymentStatus: PaymentStatus;
  amount: string;
}

export interface PaymentSyncResponse {
  synced: boolean;
  reason: string;
  orderStatus: string | null;
  paymentStatus: string | null;
}

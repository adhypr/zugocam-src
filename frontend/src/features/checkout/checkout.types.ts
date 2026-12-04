import type {
  PaymentStatus,
} from "../pembayaran/pembayaran.types";

export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED";

export interface CheckoutItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderPayload {
  recipientName: string;
  phone: string;
  address: string;
  notes?: string | null;
  items: CheckoutItemInput[];
}

export interface CheckoutOrderItem {
  id: string;
  productId: string | null;
  productName: string;
  unitPrice: string | number;
  quantity: number;
  subtotal?: string | number;
}

export interface CheckoutOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: string | number;
  shippingCost: string | number;
  total: string | number;
  recipientName: string;
  phone: string;
  address: string;
  notes: string | null;
  items?: CheckoutOrderItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface CheckoutSummary {
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  total: number;
}

export interface CheckoutResult {
  order: CheckoutOrder;
}

export interface CheckoutPaymentResult {
  order: CheckoutOrder;
  paymentStatus: PaymentStatus;
}

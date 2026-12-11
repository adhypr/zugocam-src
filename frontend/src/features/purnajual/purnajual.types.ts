export type JenisLayanan = "garansi" | "refund";
export interface PilihanBarang {
  id: string;
  orderId: string;
  label: string;
  quantity?: number;
}
export interface Lampiran {
  mimeType?: string;
  id: string;
  publicUrl?: string;
  url?: string;
  originalName: string;
}
export interface Pengajuan {
  id: string;
  claimNumber?: string;
  returnNumber?: string;
  subject?: string;
  status: string;
  description?: string;
  reason?: string;
  requestType?: string;
  adminNote?: string | null;
  rejectionReason?: string | null;
  shippingCourier?: string | null;
  shippingTrackingNumber?: string | null;
  returnCourier?: string | null;
  returnTrackingNumber?: string | null;
  requestedRefundAmount?: string;
  approvedRefundAmount?: string | null;
  order?: { orderNumber: string };
  customer?: { name: string };
  user?: { name: string };
  warrantyUnit?: {
    serialNumber: string | null;
    orderItem: { productName: string };
  };
  attachments?: Lampiran[];
  items?: {
    id: string;
    requestedQuantity: number;
    product: { name: string };
  }[];
  histories?: { id: string; toStatus: string; note: string | null }[];
  refunds?: {
    id: string;
    status: string;
    amount: string;
    providerReference?: string | null;
    failureReason?: string | null;
  }[];
}

export interface AksiPurnajual {
  suffix: string;
  body?: unknown;
  post?: boolean;
}
export interface InputRegistrasiGaransi {
  orderItemId: string;
  serialNumber: string;
  startsAt: string;
  durationDays: number;
}

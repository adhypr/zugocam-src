// Metode pembayaran yang tersedia pada checkout MVP.
export type MetodePembayaran =
  | "MIDTRANS"
  | "QRIS_MANUAL"
  | "TRANSFER_MANUAL"
  | "COD";

// Status perjalanan pesanan.
export type StatusPesanan =
  | "PENDING"
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "READY_TO_SHIP"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED";

// Informasi alamat pengiriman.
export interface AlamatPesanan {
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  streetAddress: string;
}

// Item yang akan dikirim ketika membuat pesanan.
export interface ItemBuatPesanan {
  productId: string;
  quantity: number;
}

// Info pengiriman pada pembuatan pesanan.
export interface InfoPengirimanPesananInput {
  courierCode: string;
  serviceCode: string;
  courierName?: string;
  serviceName?: string;
  estimate?: string;
  destinationAreaId?: string;
}

// Payload untuk pembuatan pesanan.
export interface BuatPesananInput {
  items: ItemBuatPesanan[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: AlamatPesanan;
  paymentMethod: MetodePembayaran;
  shipping?: InfoPengirimanPesananInput;
  promoCode?: string | null;
  customerNote?: string;
}

export interface SnapshotPengirimanPesanan {
  courierCode: string | null;
  courierName: string | null;
  serviceCode: string | null;
  serviceName: string | null;
  estimate: string | null;
  destinationAreaId: string | null;
  destinationPostalCode: string | null;
}

export interface RiwayatPengirimanPesanan {
  id: string;
  status: string;
  providerStatus: string | null;
  description: string;
  location: string | null;
  occurredAt: string;
}

export interface ShipmentPesanan {
  id: string;
  provider: string;
  referenceId: string;
  courierCompany: string;
  courierType: string;
  courierName: string | null;
  courierServiceName: string | null;
  waybillId: string | null;
  trackingId: string | null;
  trackingUrl: string | null;
  status: string;
  providerStatus: string | null;
  shippingCost: string;
  insuranceCost: string;
  driverName: string | null;
  driverPhone: string | null;
  driverPlateNumber: string | null;
  bookedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  lastTrackedAt: string | null;
  histories: RiwayatPengirimanPesanan[];
}

// Snapshot satu item pada pesanan.
export interface ItemDetailPesanan {
  id: string;
  productId: string | null;
  productSku: string;
  productName: string;
  productImageUrl: string | null;
  quantity: number;
  unitPrice: string;
  discountAmount: string;
  lineTotal: string;
  createdAt: string;
}

// Data lengkap satu pesanan.
export interface Pesanan {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: StatusPesanan;
  currency: string;
  subtotal: string;
  discountTotal: string;
  promoCode?: string | null;
  shippingTotal: string;
  taxTotal: string;
  grandTotal: string;
  shippingAddress: AlamatPesanan;
  shipping?: SnapshotPengirimanPesanan | null;
  shipments?: ShipmentPesanan[];
  paymentMethod: MetodePembayaran;
  paymentStatus?: string | null;
  payment?: {
    id: string;
    provider: string;
    method: string;
    status: string;
    amount: string;
    paidAt: string | null;
    expiredAt: string | null;
  } | null;
  customerNote: string | null;
  items: ItemDetailPesanan[];
  placedAt: string;
  paidAt: string | null;
  cancelledAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// Metadata pagination pesanan.
export interface PesananMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

// Respons pembuatan pesanan.
export interface BuatPesananResponse {
  success: boolean;
  message: string;
  data: Pesanan;
}

// Respons detail pesanan.
export interface DetailPesananResponse {
  success: boolean;
  message: string;
  data: Pesanan;
}

// Respons daftar pesanan.
export interface DaftarPesananResponse {
  success: boolean;
  message: string;
  data: Pesanan[];
  meta: PesananMeta;
}

// Respons pembatalan pesanan.
export interface BatalkanPesananResponse {
  success: boolean;
  message: string;
  data: Pesanan;
}

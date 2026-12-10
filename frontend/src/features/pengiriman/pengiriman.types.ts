export interface StatusIntegrasiPengiriman {
  biteshipEnabled: boolean;
  originConfigured: boolean;
  ready: boolean;
}

export interface AreaPengiriman {
  id: string;
  nama: string;
  negara: string | null;
  kodeNegara: string | null;
  provinsi: string | null;
  kota: string | null;
  kecamatan: string | null;
  kelurahan: string | null;
  kodePos: number | null;
}

export interface OpsiTarifPengiriman {
  penyedia: string;
  kodeKurir: string;
  namaKurir: string;
  kodeLayanan: string;
  namaLayanan: string;
  deskripsi: string | null;
  jenisLayanan: string | null;
  jenisPengiriman: string | null;
  mataUang: string;
  estimasi: string | null;
  biayaPengiriman: number;
  diskonPengiriman: number;
  biayaTambahan: number;
  biayaAsuransi: number;
  biayaCod: number;
  totalBiaya: number;
  mendukungCod: boolean;
  mendukungAsuransi: boolean;
  mendukungBuktiPengiriman: boolean;
}

export interface CekTarifPengirimanPayload {
  addressId?: string;
  postalCode?: string;
  areaId?: string;
  couriers: string[];
  items: Array<{
    productId: string;
    quantity: number;
  }>;
}

export interface BuatPengirimanAdminPayload {
  orderNumber: string;
  courierCompany: string;
  courierType: string;
  collectionMethod?: "pickup" | "drop_off";
  destinationAreaId?: string;
  destinationPostalCode?: string;
  note?: string;
}

export interface RiwayatPengirimanDetail {
  id: string;
  status: string;
  providerStatus: string | null;
  description: string;
  location: string | null;
  occurredAt: string;
}

export interface PengirimanDetail {
  id: string;
  orderId: string;
  provider: string;
  referenceId: string;
  providerOrderId: string | null;
  trackingId: string | null;
  waybillId: string | null;
  courierCompany: string;
  courierType: string;
  courierName: string | null;
  courierServiceName: string | null;
  shippingCost: string;
  insuranceCost: string;
  status: string;
  providerStatus: string | null;
  trackingUrl: string | null;
  labelUrl: string | null;
  driverName: string | null;
  driverPhone: string | null;
  driverPlateNumber: string | null;
  bookedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  lastTrackedAt: string | null;
  histories?: RiwayatPengirimanDetail[];
}

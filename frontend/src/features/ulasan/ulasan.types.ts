export interface PenulisUlasan {
  name: string;
}

export interface UlasanPublik {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  user: PenulisUlasan;
}

export interface UlasanSaya {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  product: {
    id: string;
    name: string;
    slug: string;
    imageUrl: string | null;
    isActive: boolean;
  };
  orderItem?: {
    id: string;
    order: {
      orderNumber: string;
      status: string;
    };
  } | null;
}

export interface RingkasanUlasanProduk {
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  averageRating: number;
  totalReviews: number;
}

export interface DaftarUlasanProdukData {
  product: {
    id: string;
    name: string;
    slug: string;
  };
  reviews: UlasanPublik[];
  summary: RingkasanUlasanProduk;
}

export interface DaftarUlasanProdukResponse {
  success: boolean;
  message: string;
  data: DaftarUlasanProdukData;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DaftarUlasanSayaResponse {
  success: boolean;
  message?: string;
  data: UlasanSaya[];
  meta?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface BuatUlasanInput {
  orderItemId: string;
  rating: number;
  title?: string | null;
  comment: string;
}

export interface UbahUlasanInput {
  rating?: number;
  title?: string | null;
  comment?: string;
}

export interface MutasiUlasanResponse {
  success: boolean;
  message: string;
  data: UlasanSaya;
}

export interface HapusUlasanResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
  };
}

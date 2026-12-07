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

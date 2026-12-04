// Pilihan pengurutan hasil pencarian.
export type UrutanPencarian =
  | "relevance"
  | "newest"
  | "price_asc"
  | "price_desc";

// Parameter yang dapat dikirim ke endpoint pencarian.
export interface PencarianQueryParams {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: UrutanPencarian;
}

// Informasi kategori produk dalam hasil pencarian.
export interface KategoriPencarian {
  name: string;
  slug: string;
}

// Struktur produk yang dikembalikan backend.
export interface ProdukPencarian {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  price: string;
  stock: number;
  imageUrl: string | null;
  isFeatured: boolean;
  category: KategoriPencarian;
}

// Informasi produk yang dikembalikan autocomplete.
export interface SaranProduk {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  price: string;
  imageUrl: string | null;
  category: KategoriPencarian;
}

// Metadata pagination hasil pencarian.
export interface PencarianMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

// Respons endpoint pencarian.
export interface PencarianResponse {
  success: boolean;
  message: string;
  query: string;
  data: ProdukPencarian[];
  meta: PencarianMeta;
}

// Respons endpoint saran pencarian.
export interface SaranPencarianResponse {
  success: boolean;
  message: string;
  query: string;
  data: SaranProduk[];
}

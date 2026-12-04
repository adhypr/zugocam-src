export interface KategoriProduk {
  id: string;
  name: string;
  slug: string;
}

export interface Produk {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  description: string | null;
  price: string;
  stock: number;
  imageUrl: string | null;
  gallery: string[] | null;
  specifications: Record<string, unknown> | null;
  isFeatured: boolean;
  isActive: boolean;
  category: KategoriProduk;
  createdAt: string;
  updatedAt: string;
}

export type UrutanProduk =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "name_asc";

export interface ProdukQuery {
  q?: string;
  kategori?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: UrutanProduk;
}

export interface ProdukInput {
  categoryId: string;
  name: string;
  slug: string;
  sku: string;
  brand?: string | null;
  description?: string | null;
  price: number;
  stock: number;
  imageUrl?: string | null;
  gallery?: string[];
  specifications?: Record<string, unknown>;
  isFeatured?: boolean;
}

export type ProdukUpdateInput = Partial<ProdukInput>;

export interface PaginationProduk {
  currentPage: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface DaftarProdukResponse {
  success: boolean;
  data: Produk[];
  meta: PaginationProduk;
  requestId?: string;
}

export interface DetailProdukResponse {
  success: boolean;
  data: {
    product: Produk;
  };
  requestId?: string;
}

export interface MutasiProdukResponse {
  success: boolean;
  message: string;
  data: {
    product: Produk;
  };
  requestId?: string;
}

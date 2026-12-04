export interface Kategori {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  productsCount: number;
  createdAt: string;
}

export interface PaginationMeta {
  currentPage: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface DaftarKategoriResponse {
  success: boolean;
  data: Kategori[];
  meta: PaginationMeta;
  requestId?: string;
}

export interface DetailKategoriResponse {
  success: boolean;
  data: {
    category: Kategori;
  };
  requestId?: string;
}

export interface KategoriQuery {
  q?: string;
  page?: number;
  limit?: number;
  sort?: "name_asc" | "newest";
}

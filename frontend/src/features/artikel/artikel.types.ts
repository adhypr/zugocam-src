// Status publikasi artikel.
export type StatusArtikel = "DRAFT" | "PUBLISHED";

// Informasi penulis artikel.
export interface PenulisArtikel {
  name: string;
}

// Ringkasan artikel untuk kartu dan daftar.
export interface ArtikelRingkas {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string | null;
  coverImageUrl: string | null;
  publishedAt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  author: PenulisArtikel | null;
}

// Detail artikel untuk halaman pembacaan.
export interface ArtikelDetail extends ArtikelRingkas {
  content: string;
  createdAt: string;
  updatedAt: string;
}

// Data lengkap artikel di panel administrator.
export interface ArtikelAdmin {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  category: string | null;
  author: string | null;
  thumbnailUrl: string | null;
  coverImageUrl: string | null;
  status: StatusArtikel;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArtikelAdminInput {
  title: string;
  slug?: string;
  excerpt?: string | null;
  content: string;
  category?: string | null;
  author?: string | null;
  thumbnailUrl?: string | null;
  status: StatusArtikel;
  publishedAt?: string | null;
}

// Parameter pencarian artikel publik.
export interface ParameterDaftarArtikel {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  sort?: "terbaru" | "terlama";
}

// Parameter pencarian artikel administrator.
export interface ParameterDaftarArtikelAdmin {
  page?: number;
  limit?: number;
  search?: string;
  status?: "ALL" | StatusArtikel;
}

// Metadata pagination artikel.
export interface PaginationArtikel {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

// Respons daftar artikel publik.
export interface DaftarArtikelResponse {
  success: boolean;
  message: string;
  data: ArtikelRingkas[];
  meta: PaginationArtikel;
}

// Respons daftar artikel administrator.
export interface DaftarArtikelAdminResponse {
  success: boolean;
  message: string;
  data: ArtikelAdmin[];
  meta: PaginationArtikel;
  stats: {
    total: number;
    published: number;
    draft: number;
  };
}

// Respons mutasi artikel administrator.
export interface MutasiArtikelAdminResponse {
  success: boolean;
  message: string;
  data: ArtikelAdmin;
}

// Respons kategori artikel.
export interface KategoriArtikelResponse {
  success: boolean;
  message: string;
  data: string[];
}

// Respons detail artikel.
export interface DetailArtikelResponse {
  success: boolean;
  message: string;
  data: ArtikelDetail;
}

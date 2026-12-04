import { apiClient } from "@/lib/api-client";

import type {
  ArtikelAdminInput,
  DaftarArtikelAdminResponse,
  DaftarArtikelResponse,
  DetailArtikelResponse,
  KategoriArtikelResponse,
  MutasiArtikelAdminResponse,
  ParameterDaftarArtikel,
  ParameterDaftarArtikelAdmin,
} from "./artikel.types";

// Mengambil daftar artikel publik dengan filter.
export async function ambilDaftarArtikel(
  parameter: ParameterDaftarArtikel = {},
): Promise<DaftarArtikelResponse> {
  const query = new URLSearchParams({
    page: String(parameter.page ?? 1),
    limit: String(parameter.limit ?? 10),
    sort: parameter.sort ?? "terbaru",
  });

  if (parameter.q?.trim()) {
    query.set("q", parameter.q.trim());
  }

  if (parameter.category?.trim()) {
    query.set("category", parameter.category.trim());
  }

  return apiClient.get<DaftarArtikelResponse>(`/articles?${query.toString()}`);
}

// Mengambil seluruh kategori artikel publik.
export async function ambilKategoriArtikel(): Promise<KategoriArtikelResponse> {
  return apiClient.get<KategoriArtikelResponse>("/articles/categories");
}

// Mengambil detail artikel berdasarkan slug.
export async function ambilDetailArtikel(
  slug: string,
): Promise<DetailArtikelResponse> {
  return apiClient.get<DetailArtikelResponse>(
    `/articles/${encodeURIComponent(slug)}`,
  );
}

// Mengambil daftar artikel untuk panel admin.
export async function ambilDaftarArtikelAdmin(
  parameter: ParameterDaftarArtikelAdmin = {},
): Promise<DaftarArtikelAdminResponse> {
  const query = new URLSearchParams({
    page: String(parameter.page ?? 1),
    limit: String(parameter.limit ?? 20),
    status: parameter.status ?? "ALL",
  });

  if (parameter.search?.trim()) {
    query.set("search", parameter.search.trim());
  }

  return apiClient.get<DaftarArtikelAdminResponse>(
    `/admin/articles?${query.toString()}`,
  );
}

// Membuat artikel baru dari panel admin.
export async function buatArtikelAdmin(
  payload: ArtikelAdminInput,
): Promise<MutasiArtikelAdminResponse> {
  return apiClient.post<MutasiArtikelAdminResponse>("/admin/articles", payload);
}

// Memperbarui artikel dari panel admin.
export async function ubahArtikelAdmin(
  id: string,
  payload: Partial<ArtikelAdminInput>,
): Promise<MutasiArtikelAdminResponse> {
  return apiClient.patch<MutasiArtikelAdminResponse>(
    `/admin/articles/${encodeURIComponent(id)}`,
    payload,
  );
}

// Menghapus artikel dari panel admin.
export async function hapusArtikelAdmin(
  id: string,
): Promise<{ success: boolean; message: string }> {
  return apiClient.delete<{ success: boolean; message: string }>(
    `/admin/articles/${encodeURIComponent(id)}`,
  );
}

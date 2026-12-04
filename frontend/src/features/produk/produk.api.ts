import { apiClient } from "@/lib/api-client";

import type {
  DaftarProdukResponse,
  DetailProdukResponse,
  MutasiProdukResponse,
  ProdukInput,
  ProdukQuery,
  ProdukUpdateInput,
} from "./produk.types";

const ENDPOINT = "/products";

function buatQuery(query: ProdukQuery): string {
  const params = new URLSearchParams();

  if (query.q) params.set("q", query.q);
  if (query.kategori) params.set("kategori", query.kategori);
  if (query.brand) params.set("brand", query.brand);

  if (query.minPrice !== undefined) {
    params.set("minPrice", String(query.minPrice));
  }

  if (query.maxPrice !== undefined) {
    params.set("maxPrice", String(query.maxPrice));
  }

  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 12));
  params.set("sort", query.sort ?? "newest");

  return params.toString();
}

export async function ambilDaftarProduk(
  query: ProdukQuery = {},
): Promise<DaftarProdukResponse> {
  return apiClient.get<DaftarProdukResponse>(
    `${ENDPOINT}?${buatQuery(query)}`,
  );
}

export async function ambilDetailProduk(
  slug: string,
): Promise<DetailProdukResponse> {
  return apiClient.get<DetailProdukResponse>(
    `${ENDPOINT}/${encodeURIComponent(slug)}`,
  );
}

export async function ambilDaftarProdukAdmin(
  query: ProdukQuery = {},
): Promise<DaftarProdukResponse> {
  return apiClient.get<DaftarProdukResponse>(
    `${ENDPOINT}/admin?${buatQuery(query)}`,
  );
}

export async function ambilProdukAdmin(
  id: string,
): Promise<DetailProdukResponse> {
  return apiClient.get<DetailProdukResponse>(
    `${ENDPOINT}/admin/${encodeURIComponent(id)}`,
  );
}

export async function buatProduk(
  input: ProdukInput,
): Promise<MutasiProdukResponse> {
  return apiClient.post<MutasiProdukResponse>(
    ENDPOINT,
    input,
  );
}

export async function ubahProduk(
  id: string,
  input: ProdukUpdateInput,
): Promise<MutasiProdukResponse> {
  return apiClient.patch<MutasiProdukResponse>(
    `${ENDPOINT}/${encodeURIComponent(id)}`,
    input,
  );
}

export async function nonaktifkanProduk(
  id: string,
): Promise<MutasiProdukResponse> {
  return apiClient.delete<MutasiProdukResponse>(
    `${ENDPOINT}/${encodeURIComponent(id)}`,
  );
}

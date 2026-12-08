import { apiClient } from "@/lib/api-client";

import type {
  BuatUlasanInput,
  DaftarUlasanProdukResponse,
  DaftarUlasanSayaResponse,
  HapusUlasanResponse,
  MutasiUlasanResponse,
  UbahUlasanInput,
} from "./ulasan.types";

export async function ambilUlasanProduk(
  productId: string,
  page = 1,
  limit = 10,
): Promise<DaftarUlasanProdukResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiClient.get<DaftarUlasanProdukResponse>(
    `/reviews/products/${encodeURIComponent(productId)}?${params.toString()}`,
  );
}

export async function ambilUlasanSaya(
  page = 1,
  limit = 30,
): Promise<DaftarUlasanSayaResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiClient.get<DaftarUlasanSayaResponse>(
    `/reviews/me?${params.toString()}`,
  );
}

export async function buatUlasan(
  input: BuatUlasanInput,
): Promise<MutasiUlasanResponse> {
  return apiClient.post<MutasiUlasanResponse>("/reviews", input);
}

export async function ubahUlasan(
  reviewId: string,
  input: UbahUlasanInput,
): Promise<MutasiUlasanResponse> {
  return apiClient.patch<MutasiUlasanResponse>(
    `/reviews/${encodeURIComponent(reviewId)}`,
    input,
  );
}

export async function hapusUlasan(
  reviewId: string,
): Promise<HapusUlasanResponse> {
  return apiClient.delete<HapusUlasanResponse>(
    `/reviews/${encodeURIComponent(reviewId)}`,
  );
}

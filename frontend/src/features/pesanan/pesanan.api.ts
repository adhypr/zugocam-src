import { apiClient } from "@/lib/api-client";

import type {
  BatalkanPesananResponse,
  BuatPesananInput,
  BuatPesananResponse,
  DaftarPesananResponse,
  DetailPesananResponse,
} from "./pesanan.types";

// Membuat pesanan baru.
export async function buatPesanan(
  payload: BuatPesananInput,
): Promise<BuatPesananResponse> {
  return apiClient.post<BuatPesananResponse>(
    "/orders",
    payload,
  );
}

// Mengambil daftar pesanan pelanggan.
export async function ambilDaftarPesanan(
  page = 1,
  limit = 10,
): Promise<DaftarPesananResponse> {
  const parameter = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiClient.get<DaftarPesananResponse>(
    `/orders?${parameter.toString()}`,
  );
}

// Mengambil detail pesanan berdasarkan ID atau nomor pesanan.
export async function ambilDetailPesanan(
  reference: string,
): Promise<DetailPesananResponse> {
  return apiClient.get<DetailPesananResponse>(
    `/orders/${encodeURIComponent(reference)}`,
  );
}

// Membatalkan pesanan yang belum dibayar.
export async function batalkanPesanan(
  reference: string,
): Promise<BatalkanPesananResponse> {
  return apiClient.patch<BatalkanPesananResponse>(
    `/orders/${encodeURIComponent(reference)}/cancel`,
  );
}

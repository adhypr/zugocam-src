import { apiClient } from "@/lib/api-client";

import type { DaftarUlasanProdukResponse } from "./ulasan.types";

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

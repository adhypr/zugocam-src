import { apiClient } from "@/lib/api-client";

import type {
  PencarianQueryParams,
  PencarianResponse,
  SaranPencarianResponse,
} from "./pencarian.types";

// Mengubah parameter pencarian menjadi query string.
function buatQueryString(
  parameter: PencarianQueryParams,
): string {
  const query = new URLSearchParams();

  if (parameter.q?.trim()) {
    query.set("q", parameter.q.trim());
  }

  if (parameter.category) {
    query.set("category", parameter.category);
  }

  if (parameter.brand) {
    query.set("brand", parameter.brand);
  }

  if (parameter.minPrice !== undefined) {
    query.set("minPrice", String(parameter.minPrice));
  }

  if (parameter.maxPrice !== undefined) {
    query.set("maxPrice", String(parameter.maxPrice));
  }

  if (parameter.page !== undefined) {
    query.set("page", String(parameter.page));
  }

  if (parameter.limit !== undefined) {
    query.set("limit", String(parameter.limit));
  }

  if (parameter.sort) {
    query.set("sort", parameter.sort);
  }

  return query.toString();
}

// Memanggil endpoint pencarian produk.
export async function cariProduk(
  parameter: PencarianQueryParams,
): Promise<PencarianResponse> {
  const queryString = buatQueryString(parameter);

  return apiClient.get<PencarianResponse>(
    `/search?${queryString}`,
  );
}

// Memanggil endpoint saran pencarian produk.
export async function ambilSaranPencarian(
  kataKunci: string,
): Promise<SaranPencarianResponse> {
  const query = new URLSearchParams({
    q: kataKunci.trim(),
  });

  return apiClient.get<SaranPencarianResponse>(
    `/search/suggestions?${query.toString()}`,
  );
}

import { apiClient } from "@/lib/api-client";

import type {
  DaftarKategoriResponse,
  DetailKategoriResponse,
  KategoriQuery,
} from "./kategori.types";

const ENDPOINT = "/categories";

export function ambilDaftarKategori(
  query: KategoriQuery = {},
): Promise<DaftarKategoriResponse> {
  const params = new URLSearchParams();

  if (query.q) {
    params.set("q", query.q);
  }

  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? 12));
  params.set("sort", query.sort ?? "name_asc");

  return apiClient.get<DaftarKategoriResponse>(
    `${ENDPOINT}?${params.toString()}`,
  );
}

export function ambilDetailKategori(
  slug: string,
): Promise<DetailKategoriResponse> {
  return apiClient.get<DetailKategoriResponse>(
    `${ENDPOINT}/${encodeURIComponent(slug)}`,
  );
}

import { apiClient } from "@/lib/api-client";

import type {
  DaftarProdukResponse,
  DetailProdukResponse,
  MutasiProdukResponse,
  Produk,
  ProdukInput,
  ProdukQuery,
  ProdukUpdateInput,
} from "./produk.types";

const ENDPOINT = "/products";
const ADMIN_ENDPOINT = "/admin/products";

interface ResponsDaftarProdukAdminBackend {
  success: boolean;
  message?: string;
  data:
    | Produk[]
    | {
        products: Produk[];
        pagination?: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      };
  meta?: DaftarProdukResponse["meta"];
  requestId?: string;
}

interface ResponsDetailProdukBackend {
  success: boolean;
  message?: string;
  data:
    | Produk
    | {
        product: Produk;
      };
  requestId?: string;
}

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

function buatQueryAdmin(query: ProdukQuery): string {
  const params = new URLSearchParams();

  if (query.q?.trim()) {
    params.set("search", query.q.trim());
  }

  params.set("page", String(query.page ?? 1));
  params.set("limit", String(Math.min(100, Math.max(1, query.limit ?? 20))));

  return params.toString();
}

function normalisasiProdukDetail(
  res: ResponsDetailProdukBackend,
): DetailProdukResponse {
  const product = "product" in res.data ? res.data.product : res.data;

  return {
    success: res.success,
    data: { product },
    ...(res.requestId ? { requestId: res.requestId } : {}),
  };
}

export async function ambilDaftarProduk(
  query: ProdukQuery = {},
): Promise<DaftarProdukResponse> {
  return apiClient.get<DaftarProdukResponse>(`${ENDPOINT}?${buatQuery(query)}`);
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
  const res = await apiClient.get<ResponsDaftarProdukAdminBackend>(
    `${ADMIN_ENDPOINT}?${buatQueryAdmin(query)}`,
  );

  if (Array.isArray(res.data)) {
    return {
      success: res.success,
      data: res.data,
      meta: res.meta ?? {
        currentPage: query.page ?? 1,
        perPage: query.limit ?? 20,
        totalItems: res.data.length,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
      ...(res.requestId ? { requestId: res.requestId } : {}),
    };
  }

  const products = res.data.products ?? [];
  const pag = res.data.pagination;
  const currentPage = pag?.page ?? query.page ?? 1;
  const totalPages = Math.max(1, pag?.totalPages ?? 1);

  return {
    success: res.success,
    data: products,
    meta: {
      currentPage,
      perPage: pag?.limit ?? query.limit ?? 20,
      totalItems: pag?.total ?? products.length,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
    ...(res.requestId ? { requestId: res.requestId } : {}),
  };
}

export async function ambilProdukAdmin(
  id: string,
): Promise<DetailProdukResponse> {
  const res = await apiClient.get<ResponsDetailProdukBackend>(
    `${ADMIN_ENDPOINT}/${encodeURIComponent(id)}`,
  );
  return normalisasiProdukDetail(res);
}

export async function buatProduk(
  input: ProdukInput,
): Promise<MutasiProdukResponse> {
  const res = await apiClient.post<ResponsDetailProdukBackend>(
    ADMIN_ENDPOINT,
    input,
  );
  const normalized = normalisasiProdukDetail(res);
  return {
    success: res.success,
    message: res.message ?? "Produk berhasil ditambahkan.",
    data: normalized.data,
    ...(res.requestId ? { requestId: res.requestId } : {}),
  };
}

export async function ubahProduk(
  id: string,
  input: ProdukUpdateInput,
): Promise<MutasiProdukResponse> {
  const res = await apiClient.patch<ResponsDetailProdukBackend>(
    `${ADMIN_ENDPOINT}/${encodeURIComponent(id)}`,
    input,
  );
  const normalized = normalisasiProdukDetail(res);
  return {
    success: res.success,
    message: res.message ?? "Produk berhasil diperbarui.",
    data: normalized.data,
    ...(res.requestId ? { requestId: res.requestId } : {}),
  };
}

export async function nonaktifkanProduk(
  id: string,
): Promise<MutasiProdukResponse> {
  return apiClient.delete<MutasiProdukResponse>(
    `${ADMIN_ENDPOINT}/${encodeURIComponent(id)}`,
  );
}

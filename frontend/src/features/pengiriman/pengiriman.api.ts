import { ApiError, apiClient } from "@/lib/api-client";

import type {
  AreaPengiriman,
  BuatPengirimanAdminPayload,
  CekTarifPengirimanPayload,
  OpsiTarifPengiriman,
  PengirimanDetail,
  StatusIntegrasiPengiriman,
} from "./pengiriman.types";

interface ApiDataResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const DEFAULT_STATUS_TIDAK_AKTIF: StatusIntegrasiPengiriman = {
  biteshipEnabled: false,
  originConfigured: false,
  ready: false,
};

/**
 * Memeriksa kesiapan integrasi Biteship pada backend.
 */
export async function ambilStatusPengiriman(): Promise<StatusIntegrasiPengiriman> {
  try {
    const response =
      await apiClient.get<ApiDataResponse<StatusIntegrasiPengiriman>>(
        "/shipping/status",
      );
    return response.data;
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 404 || error.status === 503)
    ) {
      return DEFAULT_STATUS_TIDAK_AKTIF;
    }
    return DEFAULT_STATUS_TIDAK_AKTIF;
  }
}

/**
 * Mencari area tujuan pengiriman melalui Biteship Maps API.
 */
export async function cariAreaPengiriman(
  input: string,
  type: "single" | "multiple" = "multiple",
): Promise<AreaPengiriman[]> {
  const params = new URLSearchParams({
    input: input.trim(),
    countries: "ID",
    type,
  });
  const response = await apiClient.get<ApiDataResponse<AreaPengiriman[]>>(
    `/shipping/areas?${params.toString()}`,
  );
  return response.data;
}

/**
 * Menghitung tarif pengiriman real-time dari Biteship.
 */
export async function cekTarifPengiriman(
  payload: CekTarifPengirimanPayload,
): Promise<OpsiTarifPengiriman[]> {
  const response = await apiClient.post<ApiDataResponse<OpsiTarifPengiriman[]>>(
    "/shipping/rates",
    payload,
  );
  return response.data;
}

/**
 * Memperbarui informasi tracking terbaru pelanggan dari Biteship.
 */
export async function perbaruiTrackingPengiriman(
  shippingId: string,
): Promise<PengirimanDetail> {
  const response = await apiClient.get<ApiDataResponse<PengirimanDetail>>(
    `/shipping/${encodeURIComponent(shippingId)}/tracking`,
  );
  return response.data;
}

/**
 * Membuat booking pengiriman Biteship dari panel administrator.
 */
export async function buatPengirimanAdmin(
  payload: BuatPengirimanAdminPayload,
): Promise<PengirimanDetail> {
  const response = await apiClient.post<ApiDataResponse<PengirimanDetail>>(
    "/admin/shipping",
    payload,
  );
  return response.data;
}

/**
 * Memperbarui tracking pengiriman dari panel administrator.
 */
export async function perbaruiTrackingAdmin(
  shippingId: string,
): Promise<PengirimanDetail> {
  const response = await apiClient.get<ApiDataResponse<PengirimanDetail>>(
    `/admin/shipping/${encodeURIComponent(shippingId)}/tracking`,
  );
  return response.data;
}

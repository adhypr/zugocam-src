import { ApiError, apiClient } from "@/lib/api-client";

import type {
  PengaturanAdminResponse,
  PengaturanToko,
  PengaturanTokoPublik,
  PengaturanTokoPublikResponse,
  SimpanPengaturanTokoResponse,
  UbahPasswordAdminInput,
  UbahPasswordAdminResponse,
} from "./pengaturan.types";

/**
 * Mengambil pengaturan toko publik dan data promo popup beranda.
 */
export async function ambilPengaturanPublik(): Promise<PengaturanTokoPublik | null> {
  try {
    const response =
      await apiClient.get<PengaturanTokoPublikResponse>("/settings/public");
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * Mengambil seluruh data pengaturan toko, status sistem, dan ringkasan modul.
 */
export function ambilPengaturanAdmin(): Promise<PengaturanAdminResponse> {
  return apiClient.get<PengaturanAdminResponse>("/admin/settings");
}

/**
 * Menyimpan perubahan pengaturan toko ke backend.
 */
export function simpanPengaturanToko(
  payload: Partial<PengaturanToko>,
): Promise<SimpanPengaturanTokoResponse> {
  return apiClient.patch<SimpanPengaturanTokoResponse>(
    "/admin/settings/store",
    payload,
  );
}

/**
 * Memperbarui password akun admin yang sedang login.
 */
export function ubahPasswordAdmin(
  payload: UbahPasswordAdminInput,
): Promise<UbahPasswordAdminResponse> {
  return apiClient.patch<UbahPasswordAdminResponse>(
    "/admin/settings/password",
    payload,
  );
}

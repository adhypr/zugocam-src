import { apiClient } from "@/lib/api-client";

import type {
  PengaturanAdminResponse,
  PengaturanToko,
  SimpanPengaturanTokoResponse,
  UbahPasswordAdminInput,
  UbahPasswordAdminResponse,
} from "./pengaturan.types";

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
  payload: PengaturanToko,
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

import { apiClient } from "@/lib/api-client";

import type {
  AlamatPenggunaResponse,
  BuatAlamatInput,
  DaftarAlamatResponse,
  DaftarPenggunaAdminResponse,
  DetailPenggunaAdminResponse,
  FilterPenggunaAdmin,
  HapusAlamatResponse,
  ProfilPenggunaResponse,
  UbahAlamatInput,
  UbahProfilInput,
  UbahStatusPenggunaResponse,
} from "./pengguna.types";

// Mengambil profil pengguna yang sedang login.
export function ambilProfilPengguna(): Promise<ProfilPenggunaResponse> {
  return apiClient.get<ProfilPenggunaResponse>("/users/me");
}

// Memperbarui nama dan nomor telepon.
export function ubahProfilPengguna(
  payload: UbahProfilInput,
): Promise<ProfilPenggunaResponse> {
  return apiClient.patch<ProfilPenggunaResponse>("/users/me", payload);
}

// Mengambil seluruh alamat pengguna.
export function ambilAlamatPengguna(): Promise<DaftarAlamatResponse> {
  return apiClient.get<DaftarAlamatResponse>("/users/me/addresses");
}

// Menambahkan alamat baru.
export function buatAlamatPengguna(
  payload: BuatAlamatInput,
): Promise<AlamatPenggunaResponse> {
  return apiClient.post<AlamatPenggunaResponse>("/users/me/addresses", payload);
}

// Mengubah alamat tertentu.
export function ubahAlamatPengguna(
  addressId: string,
  payload: UbahAlamatInput,
): Promise<AlamatPenggunaResponse> {
  return apiClient.patch<AlamatPenggunaResponse>(
    `/users/me/addresses/${encodeURIComponent(addressId)}`,
    payload,
  );
}

// Menghapus alamat tertentu.
export function hapusAlamatPengguna(
  addressId: string,
): Promise<HapusAlamatResponse> {
  return apiClient.delete<HapusAlamatResponse>(
    `/users/me/addresses/${encodeURIComponent(addressId)}`,
  );
}

// Mengambil daftar seluruh pengguna untuk halaman admin.
export function ambilDaftarPenggunaAdmin(
  filter: FilterPenggunaAdmin = {},
): Promise<DaftarPenggunaAdminResponse> {
  const params = new URLSearchParams();

  if (filter.page) params.set("page", String(filter.page));
  if (filter.limit) params.set("limit", String(filter.limit));
  if (filter.search?.trim()) params.set("search", filter.search.trim());
  if (filter.role && filter.role !== "ALL") params.set("role", filter.role);
  if (filter.status && filter.status !== "ALL") {
    params.set("status", filter.status);
  }

  const query = params.toString();
  const path = query ? `/admin/users?${query}` : "/admin/users";

  return apiClient.get<DaftarPenggunaAdminResponse>(path);
}

// Mengambil detail satu pengguna untuk modal admin.
export function ambilDetailPenggunaAdmin(
  userId: string,
): Promise<DetailPenggunaAdminResponse> {
  return apiClient.get<DetailPenggunaAdminResponse>(
    `/admin/users/${encodeURIComponent(userId)}`,
  );
}

// Memperbarui status aktif/nonaktif akun pengguna oleh admin.
export function ubahStatusPenggunaAdmin(
  userId: string,
  isActive: boolean,
): Promise<UbahStatusPenggunaResponse> {
  return apiClient.patch<UbahStatusPenggunaResponse>(
    `/admin/users/${encodeURIComponent(userId)}/status`,
    { isActive },
  );
}

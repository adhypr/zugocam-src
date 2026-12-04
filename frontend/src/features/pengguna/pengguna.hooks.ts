import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ApiError } from "@/lib/api-client";

import {
  ambilAlamatPengguna,
  ambilDaftarPenggunaAdmin,
  ambilDetailPenggunaAdmin,
  ambilProfilPengguna,
  buatAlamatPengguna,
  hapusAlamatPengguna,
  ubahAlamatPengguna,
  ubahProfilPengguna,
  ubahStatusPenggunaAdmin,
} from "./pengguna.api";

import type {
  BuatAlamatInput,
  FilterPenggunaAdmin,
  UbahAlamatInput,
  UbahProfilInput,
} from "./pengguna.types";

// Query key terpusat untuk fitur pengguna.
export const penggunaKeys = {
  all: ["pengguna"] as const,

  profil: () => [...penggunaKeys.all, "profil"] as const,

  alamat: () => [...penggunaKeys.all, "alamat"] as const,

  adminList: (filter: FilterPenggunaAdmin) =>
    [...penggunaKeys.all, "admin-list", filter] as const,

  adminDetail: (userId: string | null) =>
    [...penggunaKeys.all, "admin-detail", userId] as const,
};

// Hook mengambil profil pengguna.
export function useProfilPengguna() {
  return useQuery({
    queryKey: penggunaKeys.profil(),

    queryFn: ambilProfilPengguna,

    staleTime: 60_000,

    retry: false,
  });
}

// Hook mengubah profil.
export function useUbahProfilPengguna() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UbahProfilInput) => ubahProfilPengguna(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: penggunaKeys.profil(),
      });
    },

    retry: false,
  });
}

// Hook mengambil seluruh alamat.
export function useDaftarAlamatPengguna() {
  return useQuery({
    queryKey: penggunaKeys.alamat(),

    queryFn: ambilAlamatPengguna,

    staleTime: 30_000,

    retry: false,
  });
}

// Hook menambahkan alamat.
export function useBuatAlamatPengguna() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BuatAlamatInput) => buatAlamatPengguna(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: penggunaKeys.alamat(),
      });
    },

    retry: false,
  });
}

// Hook mengubah alamat.
export function useUbahAlamatPengguna() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { addressId: string; payload: UbahAlamatInput }) =>
      ubahAlamatPengguna(input.addressId, input.payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: penggunaKeys.alamat(),
      });
    },

    retry: false,
  });
}

// Hook menghapus alamat.
export function useHapusAlamatPengguna() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) => hapusAlamatPengguna(addressId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: penggunaKeys.alamat(),
      });
    },

    retry: false,
  });
}

// Hook mengambil daftar pengguna untuk halaman admin.
export function useDaftarPenggunaAdmin(filter: FilterPenggunaAdmin) {
  return useQuery({
    queryKey: penggunaKeys.adminList(filter),
    queryFn: () => ambilDaftarPenggunaAdmin(filter),
    staleTime: 15_000,
    retry: false,
  });
}

// Hook mengambil detail satu pengguna untuk modal admin.
export function useDetailPenggunaAdmin(userId: string | null) {
  return useQuery({
    queryKey: penggunaKeys.adminDetail(userId),
    queryFn: () => ambilDetailPenggunaAdmin(userId ?? ""),
    enabled: Boolean(userId),
    staleTime: 15_000,
    retry: false,
  });
}

// Hook mengubah status aktif/nonaktif akun pengguna.
export function useUbahStatusPenggunaAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { userId: string; isActive: boolean }) =>
      ubahStatusPenggunaAdmin(input.userId, input.isActive),

    onSuccess: async (respons) => {
      toast.success(respons.message);
      await queryClient.invalidateQueries({
        queryKey: penggunaKeys.all,
      });
    },

    onError: (error) => {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal memperbarui status akun pengguna.";
      toast.error(pesan);
    },

    retry: false,
  });
}

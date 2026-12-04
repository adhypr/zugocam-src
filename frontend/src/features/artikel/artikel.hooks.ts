import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  ambilDaftarArtikel,
  ambilDaftarArtikelAdmin,
  ambilDetailArtikel,
  ambilKategoriArtikel,
  buatArtikelAdmin,
  hapusArtikelAdmin,
  ubahArtikelAdmin,
} from "./artikel.api";

import type {
  ArtikelAdminInput,
  ParameterDaftarArtikel,
  ParameterDaftarArtikelAdmin,
} from "./artikel.types";

// Query key terpusat untuk modul artikel.
export const artikelKeys = {
  all: ["artikel"] as const,

  daftar: (parameter: ParameterDaftarArtikel) =>
    [...artikelKeys.all, "daftar", parameter] as const,

  kategori: () => [...artikelKeys.all, "kategori"] as const,

  detail: (slug: string) => [...artikelKeys.all, "detail", slug] as const,

  adminDaftar: (parameter: ParameterDaftarArtikelAdmin) =>
    [...artikelKeys.all, "admin", parameter] as const,
};

// Hook daftar artikel publik.
export function useDaftarArtikel(parameter: ParameterDaftarArtikel = {}) {
  return useQuery({
    queryKey: artikelKeys.daftar(parameter),
    queryFn: () => ambilDaftarArtikel(parameter),
    staleTime: 60_000,
    retry: 1,
  });
}

// Hook kategori artikel publik.
export function useKategoriArtikel() {
  return useQuery({
    queryKey: artikelKeys.kategori(),
    queryFn: ambilKategoriArtikel,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}

// Hook detail artikel publik.
export function useDetailArtikel(slug: string) {
  return useQuery({
    queryKey: artikelKeys.detail(slug),
    queryFn: () => ambilDetailArtikel(slug),
    enabled: slug.trim().length > 0,
    staleTime: 60_000,
    retry: 1,
  });
}

// Hook daftar artikel administrator.
export function useDaftarArtikelAdmin(
  parameter: ParameterDaftarArtikelAdmin = {},
) {
  return useQuery({
    queryKey: artikelKeys.adminDaftar(parameter),
    queryFn: () => ambilDaftarArtikelAdmin(parameter),
    staleTime: 30_000,
    retry: 1,
  });
}

// Hook membuat artikel baru.
export function useBuatArtikelAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ArtikelAdminInput) => buatArtikelAdmin(payload),

    onSuccess: async (respons) => {
      await queryClient.invalidateQueries({ queryKey: artikelKeys.all });
      toast.success(respons.message || "Artikel berhasil dibuat.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Gagal membuat artikel.",
      );
    },
  });
}

// Hook memperbarui artikel.
export function useUbahArtikelAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ArtikelAdminInput>;
    }) => ubahArtikelAdmin(id, payload),

    onSuccess: async (respons) => {
      await queryClient.invalidateQueries({ queryKey: artikelKeys.all });
      toast.success(respons.message || "Artikel berhasil diperbarui.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Gagal memperbarui artikel.",
      );
    },
  });
}

// Hook menghapus artikel.
export function useHapusArtikelAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hapusArtikelAdmin(id),

    onSuccess: async (respons) => {
      await queryClient.invalidateQueries({ queryKey: artikelKeys.all });
      toast.success(respons.message || "Artikel berhasil dihapus.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Gagal menghapus artikel.",
      );
    },
  });
}

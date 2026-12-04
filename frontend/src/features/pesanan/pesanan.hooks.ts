import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ambilDaftarPesanan,
  ambilDetailPesanan,
  batalkanPesanan,
  buatPesanan,
} from "./pesanan.api";

import type {
  BuatPesananInput,
} from "./pesanan.types";

// Query key terpusat untuk modul pesanan.
export const pesananKeys = {
  all: ["pesanan"] as const,

  daftar: (page: number, limit: number) =>
    [...pesananKeys.all, "daftar", page, limit] as const,

  detail: (reference: string) =>
    [...pesananKeys.all, "detail", reference] as const,
};

// Hook pembuatan pesanan.
export function useBuatPesanan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BuatPesananInput) =>
      buatPesanan(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: pesananKeys.all,
      });
    },

    retry: false,
  });
}

// Hook daftar pesanan.
export function useDaftarPesanan(
  page = 1,
  limit = 10,
) {
  return useQuery({
    queryKey: pesananKeys.daftar(page, limit),

    queryFn: () =>
      ambilDaftarPesanan(page, limit),

    staleTime: 30_000,

    retry: 1,
  });
}

// Hook detail pesanan.
export function useDetailPesanan(
  reference: string,
) {
  return useQuery({
    queryKey: pesananKeys.detail(reference),

    queryFn: () =>
      ambilDetailPesanan(reference),

    enabled: reference.trim().length > 0,

    staleTime: 30_000,

    retry: 1,
  });
}

// Hook pembatalan pesanan.
export function useBatalkanPesanan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reference: string) =>
      batalkanPesanan(reference),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: pesananKeys.all,
      });
    },

    retry: false,
  });
}

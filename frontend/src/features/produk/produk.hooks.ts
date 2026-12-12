"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ambilDaftarProduk,
  ambilDaftarProdukAdmin,
  ambilDetailProduk,
  ambilProdukAdmin,
  buatProduk,
  ubahProduk,
  nonaktifkanProduk,
} from "./produk.api";

import type {
  ProdukInput,
  ProdukQuery,
  ProdukUpdateInput,
} from "./produk.types";

export const kunciProduk = {
  semua: ["produk"] as const,

  daftar: (query: ProdukQuery) =>
    [...kunciProduk.semua, "daftar", query] as const,

  detail: (slug: string) =>
    [...kunciProduk.semua, "detail", slug] as const,

  admin: () =>
    [...kunciProduk.semua, "admin"] as const,

  daftarAdmin: (query: ProdukQuery) =>
    [...kunciProduk.admin(), "daftar", query] as const,

  detailAdmin: (id: string) =>
    [...kunciProduk.admin(), "detail", id] as const,
};

export function useDaftarProduk(query: ProdukQuery = {}, enabled = true) {
  return useQuery({
    queryKey: kunciProduk.daftar(query),
    queryFn: () => ambilDaftarProduk(query),
    enabled,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useDetailProduk(slug: string) {
  return useQuery({
    queryKey: kunciProduk.detail(slug),
    queryFn: () => ambilDetailProduk(slug),
    enabled: slug.trim().length > 0,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useDaftarProdukAdmin(
  query: ProdukQuery = {},
) {
  return useQuery({
    queryKey: kunciProduk.daftarAdmin(query),
    queryFn: () => ambilDaftarProdukAdmin(query),
    staleTime: 15_000,
    retry: 1,
  });
}

export function useProdukAdmin(id: string) {
  return useQuery({
    queryKey: kunciProduk.detailAdmin(id),
    queryFn: () => ambilProdukAdmin(id),
    enabled: id.trim().length > 0,
    retry: 1,
  });
}

export function useBuatProduk() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ProdukInput) => buatProduk(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: kunciProduk.semua,
      });
    },
  });
}

export function useUbahProduk() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: ProdukUpdateInput;
    }) => ubahProduk(id, input),

    onSuccess: async (_result, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: kunciProduk.semua,
        }),

        queryClient.invalidateQueries({
          queryKey: kunciProduk.detailAdmin(variables.id),
        }),
      ]);
    },
  });
}

export function useNonaktifkanProduk() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => nonaktifkanProduk(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: kunciProduk.semua,
      });
    },
  });
}

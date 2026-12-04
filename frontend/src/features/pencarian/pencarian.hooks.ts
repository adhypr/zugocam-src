import { useQuery } from "@tanstack/react-query";

import {
  ambilSaranPencarian,
  cariProduk,
} from "./pencarian.api";

import type {
  PencarianQueryParams,
} from "./pencarian.types";

// Kumpulan query key modul pencarian.
export const pencarianKeys = {
  all: ["pencarian"] as const,

  hasil: (parameter: PencarianQueryParams) =>
    [...pencarianKeys.all, "hasil", parameter] as const,

  saran: (kataKunci: string) =>
    [...pencarianKeys.all, "saran", kataKunci] as const,
};

// Mengambil hasil pencarian berdasarkan parameter.
export function usePencarian(
  parameter: PencarianQueryParams,
) {
  const memilikiParameter =
    Boolean(parameter.q?.trim()) ||
    Boolean(parameter.category) ||
    Boolean(parameter.brand) ||
    parameter.minPrice !== undefined ||
    parameter.maxPrice !== undefined;

  return useQuery({
    queryKey: pencarianKeys.hasil(parameter),

    queryFn: () => cariProduk(parameter),

    enabled: memilikiParameter,

    staleTime: 30_000,

    gcTime: 5 * 60_000,

    retry: 1,
  });
}

// Mengambil saran produk untuk autocomplete.
export function useSaranPencarian(
  kataKunci: string,
) {
  const query = kataKunci.trim();

  return useQuery({
    queryKey: pencarianKeys.saran(query),

    queryFn: () => ambilSaranPencarian(query),

    enabled: query.length >= 2,

    staleTime: 30_000,

    gcTime: 5 * 60_000,

    retry: false,
  });
}

"use client";

import { useQuery } from "@tanstack/react-query";

import {
  ambilDaftarKategori,
  ambilDetailKategori,
} from "./kategori.api";

import type {
  KategoriQuery,
} from "./kategori.types";

export const kunciKategori = {
  semua: ["kategori"] as const,

  daftar: (query: KategoriQuery) =>
    [...kunciKategori.semua, "daftar", query] as const,

  detail: (slug: string) =>
    [...kunciKategori.semua, "detail", slug] as const,
};

export function useDaftarKategori(
  query: KategoriQuery = {},
) {
  return useQuery({
    queryKey: kunciKategori.daftar(query),

    queryFn: () => ambilDaftarKategori(query),

    staleTime: 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useDetailKategori(slug: string) {
  return useQuery({
    queryKey: kunciKategori.detail(slug),

    queryFn: () => ambilDetailKategori(slug),

    enabled: slug.trim().length > 0,

    staleTime: 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

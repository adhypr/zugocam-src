"use client";

import { useQuery } from "@tanstack/react-query";

import { ambilUlasanProduk } from "./ulasan.api";

export const kunciUlasan = {
  semua: ["ulasan"] as const,
  produk: (productId: string, page: number, limit: number) =>
    [...kunciUlasan.semua, "produk", productId, page, limit] as const,
};

export function useUlasanProduk(productId: string, page = 1, limit = 10) {
  return useQuery({
    queryKey: kunciUlasan.produk(productId, page, limit),
    queryFn: () => ambilUlasanProduk(productId, page, limit),
    enabled: productId.trim().length > 0,
    staleTime: 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

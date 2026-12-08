"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ambilUlasanProduk,
  buatUlasan,
  hapusUlasan,
  ubahUlasan,
} from "./ulasan.api";
import type { BuatUlasanInput, UbahUlasanInput } from "./ulasan.types";

export const kunciUlasan = {
  semua: ["ulasan"] as const,
  saya: ["ulasan", "saya"] as const,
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

export function useBuatUlasan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: BuatUlasanInput) => buatUlasan(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: kunciUlasan.semua });
    },
  });
}

export function useUbahUlasan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reviewId,
      input,
    }: {
      reviewId: string;
      input: UbahUlasanInput;
    }) => ubahUlasan(reviewId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: kunciUlasan.semua });
    },
  });
}

export function useHapusUlasan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: string) => hapusUlasan(reviewId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: kunciUlasan.semua });
    },
  });
}

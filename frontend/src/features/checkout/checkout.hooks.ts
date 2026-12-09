"use client";
import { t } from "@/i18n/language.store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { checkoutApi } from "./checkout.api";

import type { CreateOrderPayload } from "./checkout.types";

export const checkoutQueryKeys = {
  all: ["checkout"] as const,

  buatPesanan: () => [...checkoutQueryKeys.all, "buat-pesanan"] as const,
};

export function useBuatPesanan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: checkoutQueryKeys.buatPesanan(),

    mutationFn: (payload: CreateOrderPayload) =>
      checkoutApi.buatPesanan(payload),

    onSuccess: async (pesanan) => {
      // Memperbarui cache setelah pesanan berhasil dibuat.
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["pesanan"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["orders"],
        }),

        queryClient.invalidateQueries({
          queryKey: checkoutQueryKeys.all,
        }),

        queryClient.invalidateQueries({
          queryKey: ["keranjang"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["produk"],
        }),
      ]);

      toast.success(t(`Pesanan ${pesanan.orderNumber} berhasil dibuat.`));
    },

    onError: (error: Error) => {
      toast.error(t(error.message || "Pesanan gagal dibuat."));
    },
  });
}

// Alias untuk penggunaan pada komponen checkout.
export function useCheckout() {
  return useBuatPesanan();
}

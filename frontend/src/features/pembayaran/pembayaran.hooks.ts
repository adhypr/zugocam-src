import {
  useMutation,
} from "@tanstack/react-query";

import {
  pembayaranApi,
} from "./pembayaran.api";

import type {
  CreatePaymentPayload,
} from "./pembayaran.types";

export const pembayaranQueryKeys = {
  all: ["pembayaran"] as const,

  buatPembayaran: () =>
    [...pembayaranQueryKeys.all, "buat-pembayaran"] as const,
};

export function useBuatPembayaran() {
  return useMutation({
    mutationKey: pembayaranQueryKeys.buatPembayaran(),

    mutationFn: (
      payload: CreatePaymentPayload,
    ) => pembayaranApi.buatPembayaran(payload),
  });
}

export function useSinkronkanPembayaran() {
  return useMutation({
    mutationKey: [...pembayaranQueryKeys.all, "sinkronkan"] as const,
    mutationFn: (payload: CreatePaymentPayload) =>
      pembayaranApi.sinkronkanStatus(payload),
  });
}

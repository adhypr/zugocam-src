import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { pesananKeys } from "@/features/pesanan/pesanan.hooks";
import { useBahasa } from "@/i18n/language.store";
import { ApiError } from "@/lib/api-client";

import {
  ambilStatusPengiriman,
  buatPengirimanAdmin,
  cariAreaPengiriman,
  cekTarifPengiriman,
  perbaruiTrackingAdmin,
  perbaruiTrackingPengiriman,
} from "./pengiriman.api";
import type {
  BuatPengirimanAdminPayload,
  CekTarifPengirimanPayload,
} from "./pengiriman.types";

export const pengirimanKeys = {
  all: ["pengiriman"] as const,
  status: () => [...pengirimanKeys.all, "status"] as const,
  area: (keyword: string) => [...pengirimanKeys.all, "area", keyword] as const,
  tarif: (kunci: string) => [...pengirimanKeys.all, "tarif", kunci] as const,
};

export function useStatusPengiriman(enabled = true) {
  return useQuery({
    queryKey: pengirimanKeys.status(),
    queryFn: ambilStatusPengiriman,
    enabled,
    staleTime: 60_000,
    retry: false,
  });
}

export function useCariAreaPengiriman(keyword: string, enabled = true) {
  const kataBersih = keyword.trim();
  return useQuery({
    queryKey: pengirimanKeys.area(kataBersih),
    queryFn: () => cariAreaPengiriman(kataBersih, "multiple"),
    enabled: enabled && kataBersih.length >= 3,
    staleTime: 60_000,
    retry: false,
  });
}

export function useTarifPengiriman(
  kunci: string,
  payload: CekTarifPengirimanPayload | null,
  enabled = true,
) {
  return useQuery({
    queryKey: pengirimanKeys.tarif(kunci),
    queryFn: () => {
      if (!payload) {
        return Promise.resolve([]);
      }
      return cekTarifPengiriman(payload);
    },
    enabled: enabled && payload !== null,
    staleTime: 45_000,
    retry: false,
  });
}

export function usePerbaruiTrackingPengiriman(orderReference: string) {
  const { t } = useBahasa();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shippingId: string) => perbaruiTrackingPengiriman(shippingId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: pesananKeys.detail(orderReference),
      });
      await queryClient.invalidateQueries({
        queryKey: pesananKeys.all,
      });
      toast.success(t("Status pelacakan pengiriman berhasil diperbarui."));
    },

    onError: (error) => {
      const pesan =
        error instanceof ApiError
          ? error.message
          : t("Gagal memperbarui pelacakan pengiriman dari Biteship.");
      toast.error(pesan);
    },

    retry: false,
  });
}

export function useBuatPengirimanAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: BuatPengirimanAdminPayload) =>
      buatPengirimanAdmin(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin", "pesanan"],
      });
      toast.success("Booking pengiriman Biteship berhasil dibuat.");
    },

    onError: (error) => {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal membuat booking pengiriman Biteship.";
      toast.error(pesan);
    },

    retry: false,
  });
}

export function usePerbaruiTrackingAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shippingId: string) => perbaruiTrackingAdmin(shippingId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin", "pesanan"],
      });
      toast.success("Tracking pengiriman berhasil diperbarui.");
    },

    onError: (error) => {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal memperbarui tracking pengiriman.";
      toast.error(pesan);
    },

    retry: false,
  });
}

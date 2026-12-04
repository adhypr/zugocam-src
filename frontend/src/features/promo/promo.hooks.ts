import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import { promoApi } from "./promo.api";

import type {
  CreatePromoPayload,
  PromoListQuery,
  UpdatePromoPayload,
  ValidatePromoPayload,
} from "./promo.types";

export const promoQueryKeys = {
  all: ["promos"] as const,

  publik: () =>
    [...promoQueryKeys.all, "public"] as const,

  admin: () =>
    [...promoQueryKeys.all, "admin"] as const,

  daftarAdmin: (query: PromoListQuery) =>
    [...promoQueryKeys.admin(), query] as const,

  detailAdmin: (promoId: string) =>
    [...promoQueryKeys.admin(), "detail", promoId] as const,
};

export function usePromoPublik() {
  return useQuery({
    queryKey: promoQueryKeys.publik(),
    queryFn: () => promoApi.daftarPublik(),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useValidasiPromo() {
  return useMutation({
    mutationFn: (
      payload: ValidatePromoPayload,
    ) => promoApi.validasiKode(payload),

    onError: (error) => {
      const message =
        error instanceof Error
          ? error.message
          : "Kode promo gagal divalidasi.";

      toast.error(message);
    },
  });
}

export function useDaftarPromoAdmin(
  query: PromoListQuery,
) {
  return useQuery({
    queryKey: promoQueryKeys.daftarAdmin(query),
    queryFn: () => promoApi.daftarAdmin(query),
    staleTime: 30 * 1000,
    retry: 1,
  });
}

export function useDetailPromoAdmin(
  promoId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: promoQueryKeys.detailAdmin(promoId),
    queryFn: () => promoApi.detailAdmin(promoId),
    enabled: enabled && promoId.length > 0,
    staleTime: 30 * 1000,
  });
}

export function useBuatPromo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      payload: CreatePromoPayload,
    ) => promoApi.buat(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: promoQueryKeys.admin(),
      });

      await queryClient.invalidateQueries({
        queryKey: promoQueryKeys.publik(),
      });

      toast.success("Promo berhasil dibuat.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Promo gagal dibuat.",
      );
    },
  });
}

export function useUbahPromo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      promoId,
      payload,
    }: {
      promoId: string;
      payload: UpdatePromoPayload;
    }) => promoApi.ubah(promoId, payload),

    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({
        queryKey: promoQueryKeys.admin(),
      });

      await queryClient.invalidateQueries({
        queryKey: promoQueryKeys.publik(),
      });

      await queryClient.invalidateQueries({
        queryKey: promoQueryKeys.detailAdmin(
          variables.promoId,
        ),
      });

      toast.success("Promo berhasil diperbarui.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Promo gagal diperbarui.",
      );
    },
  });
}

export function useNonaktifkanPromo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (promoId: string) =>
      promoApi.nonaktifkan(promoId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: promoQueryKeys.admin(),
      });

      await queryClient.invalidateQueries({
        queryKey: promoQueryKeys.publik(),
      });

      toast.success("Promo berhasil dinonaktifkan.");
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Promo gagal dinonaktifkan.",
      );
    },
  });
}

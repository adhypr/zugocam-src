import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ApiError } from "@/lib/api-client";

import {
  ambilPengaturanAdmin,
  ambilPengaturanPublik,
  simpanPengaturanToko,
  ubahPasswordAdmin,
} from "./pengaturan.api";
import type {
  PengaturanToko,
  UbahPasswordAdminInput,
} from "./pengaturan.types";

export const pengaturanKeys = {
  all: ["pengaturan"] as const,
  publik: () => [...pengaturanKeys.all, "publik"] as const,
  admin: () => [...pengaturanKeys.all, "admin"] as const,
};

export function usePengaturanPublik(enabled = true) {
  return useQuery({
    enabled,
    queryKey: pengaturanKeys.publik(),
    queryFn: ambilPengaturanPublik,
    staleTime: 30_000,
    refetchInterval: enabled ? 30_000 : false,
    retry: false,
  });
}

export function usePengaturanAdmin() {
  return useQuery({
    queryKey: pengaturanKeys.admin(),
    queryFn: ambilPengaturanAdmin,
    staleTime: 30_000,
    retry: false,
  });
}

export function useSimpanPengaturanToko() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<PengaturanToko>) =>
      simpanPengaturanToko(payload),

    onSuccess: async (respons) => {
      toast.success(respons.message);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: pengaturanKeys.admin(),
        }),
        queryClient.invalidateQueries({
          queryKey: pengaturanKeys.publik(),
        }),
      ]);
    },

    onError: (error) => {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal menyimpan pengaturan toko.";
      toast.error(pesan);
    },

    retry: false,
  });
}

export function useUbahPasswordAdmin() {
  return useMutation({
    mutationFn: (payload: UbahPasswordAdminInput) => ubahPasswordAdmin(payload),

    onSuccess: (respons) => {
      toast.success(respons.message);
    },

    onError: (error) => {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal memperbarui password admin.";
      toast.error(pesan);
    },

    retry: false,
  });
}

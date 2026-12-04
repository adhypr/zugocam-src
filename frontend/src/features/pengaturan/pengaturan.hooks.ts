import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ApiError } from "@/lib/api-client";

import {
  ambilPengaturanAdmin,
  simpanPengaturanToko,
  ubahPasswordAdmin,
} from "./pengaturan.api";
import type {
  PengaturanToko,
  UbahPasswordAdminInput,
} from "./pengaturan.types";

export const pengaturanKeys = {
  all: ["pengaturan"] as const,
  admin: () => [...pengaturanKeys.all, "admin"] as const,
};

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
    mutationFn: (payload: PengaturanToko) => simpanPengaturanToko(payload),

    onSuccess: async (respons) => {
      toast.success(respons.message);
      await queryClient.invalidateQueries({
        queryKey: pengaturanKeys.admin(),
      });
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

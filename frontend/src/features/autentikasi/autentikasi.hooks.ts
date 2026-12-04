"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  ambilPenggunaAktif,
  loginPengguna,
  logoutPengguna,
  registrasiPengguna,
} from "./autentikasi.api";

import type {
  LoginInput,
  RegistrasiInput,
  ResponsApi,
  ResponsAutentikasi,
  Pengguna,
} from "./autentikasi.types";

export const kunciAutentikasi = {
  semua: ["autentikasi"] as const,

  profil: () =>
    [...kunciAutentikasi.semua, "profil"] as const,
};

export function usePenggunaAktif() {
  return useQuery({
    queryKey: kunciAutentikasi.profil(),
    queryFn: async () => {
      const respons = await ambilPenggunaAktif();

      return respons.data.user;
    },
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useRegistrasi() {
  const queryClient = useQueryClient();

  return useMutation<
    ResponsApi<ResponsAutentikasi>,
    Error,
    RegistrasiInput
  >({
    mutationFn: registrasiPengguna,

    onSuccess: (respons) => {
      queryClient.setQueryData<Pengguna>(
        kunciAutentikasi.profil(),
        respons.data.user,
      );
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<
    ResponsApi<ResponsAutentikasi>,
    Error,
    LoginInput
  >({
    mutationFn: loginPengguna,

    onSuccess: (respons) => {
      queryClient.setQueryData<Pengguna>(
        kunciAutentikasi.profil(),
        respons.data.user,
      );
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutPengguna,

    onSuccess: async () => {
      queryClient.removeQueries({
        queryKey: kunciAutentikasi.semua,
      });

      await queryClient.invalidateQueries();
    },
  });
}

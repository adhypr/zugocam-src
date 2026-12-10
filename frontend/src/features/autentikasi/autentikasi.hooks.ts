"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ambilPenggunaAktif,
  loginPengguna,
  logoutPengguna,
  registrasiPengguna,
} from "./autentikasi.api";
import { kunciAutentikasi, perbaruiSesi } from "./autentikasi.cache";

export { kunciAutentikasi } from "./autentikasi.cache";

import type {
  LoginInput,
  RegistrasiInput,
  ResponsApi,
  ResponsAutentikasi,
} from "./autentikasi.types";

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

  return useMutation<ResponsApi<ResponsAutentikasi>, Error, RegistrasiInput>({
    mutationFn: registrasiPengguna,

    onSuccess: (respons) => {
      return perbaruiSesi(queryClient, respons.data.user);
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<ResponsApi<ResponsAutentikasi>, Error, LoginInput>({
    mutationFn: loginPengguna,

    onSuccess: (respons) => {
      return perbaruiSesi(queryClient, respons.data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logoutPengguna,

    onSuccess: () => perbaruiSesi(queryClient, null),
  });
}

import { apiClient } from "@/lib/api-client";

import type {
  LoginInput,
  RegistrasiInput,
  ResponsApi,
  ResponsAutentikasi,
  ResponsLogout,
} from "./autentikasi.types";

const AUTH_ENDPOINT = "/auth";

export async function registrasiPengguna(
  input: RegistrasiInput,
): Promise<ResponsApi<ResponsAutentikasi>> {
  return apiClient.post<
    ResponsApi<ResponsAutentikasi>
  >(`${AUTH_ENDPOINT}/register`, input);
}

export async function loginPengguna(
  input: LoginInput,
): Promise<ResponsApi<ResponsAutentikasi>> {
  return apiClient.post<
    ResponsApi<ResponsAutentikasi>
  >(`${AUTH_ENDPOINT}/login`, input);
}

export async function logoutPengguna(): Promise<ResponsLogout> {
  return apiClient.post<ResponsLogout>(
    `${AUTH_ENDPOINT}/logout`,
  );
}

export async function ambilPenggunaAktif(): Promise<
  ResponsApi<ResponsAutentikasi>
> {
  return apiClient.get<
    ResponsApi<ResponsAutentikasi>
  >(`${AUTH_ENDPOINT}/me`);
}

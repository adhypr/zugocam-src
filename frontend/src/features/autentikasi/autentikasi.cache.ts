import type { QueryClient } from "@tanstack/react-query";

import type { Pengguna } from "./autentikasi.types";

export const kunciAutentikasi = {
  semua: ["autentikasi"] as const,
  profil: () => [...kunciAutentikasi.semua, "profil"] as const,
};

export async function perbaruiSesi(
  queryClient: QueryClient,
  pengguna: Pengguna | null,
): Promise<void> {
  // Request dari sesi sebelumnya tidak boleh menimpa data setelah login/logout.
  await queryClient.cancelQueries();
  queryClient.setQueryData<Pengguna | null>(
    kunciAutentikasi.profil(),
    pengguna,
  );

  // Buang profil, alamat, dan pesanan lama, termasuk error 401 sebelum login.
  await queryClient.resetQueries({
    predicate: (query) => query.queryKey[0] !== kunciAutentikasi.semua[0],
  });
}

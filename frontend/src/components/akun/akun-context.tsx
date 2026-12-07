"use client";

import { createContext, useContext } from "react";

import type { AktivitasAkunItem } from "@/components/akun/tab-dashboard-akun";
import type {
  ReturSayaItem,
  UlasanSayaItem,
} from "@/features/pengguna/akun-aktivitas.hooks";
import type {
  AlamatPengguna,
  ProfilPengguna,
} from "@/features/pengguna/pengguna.types";
import type { Pesanan } from "@/features/pesanan/pesanan.types";

export interface AkunDataContextValue {
  readonly profil: ProfilPengguna;
  readonly daftarAlamat: AlamatPengguna[];
  readonly pesananList: Pesanan[];
  readonly totalPesanan: number;
  readonly ulasanList: UlasanSayaItem[];
  readonly returList: ReturSayaItem[];
  readonly daftarAktivitas: AktivitasAkunItem[];
  readonly jumlahFavorit: number;
  readonly sedangLogout: boolean;
  readonly onLogout: () => void;
}

export const AkunDataContext = createContext<AkunDataContextValue | null>(null);

export function useAkunData(): AkunDataContextValue {
  const ctx = useContext(AkunDataContext);
  if (!ctx) {
    throw new Error("useAkunData harus dipakai di dalam AkunDataContext.");
  }
  return ctx;
}

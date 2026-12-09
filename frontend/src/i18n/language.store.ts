"use client";

import { create } from "zustand";
import { terjemahkanTeks, type Bahasa } from "./translate";

export const KUNCI_BAHASA = "zugocam-language-v1";

interface BahasaState {
  bahasa: Bahasa;
  setBahasa: (bahasa: Bahasa) => void;
}

export const useBahasaStore = create<BahasaState>((set) => ({
  bahasa: "id",
  setBahasa: (bahasa) => {
    set({ bahasa });
    try {
      localStorage.setItem(KUNCI_BAHASA, bahasa);
    } catch {
      // Pilihan bahasa tetap bekerja saat browser memblokir penyimpanan.
    }
  },
}));

// Fungsi stabil agar callback form/toast selalu membaca bahasa terbaru.
export function t(text: string): string {
  return terjemahkanTeks(text, useBahasaStore.getState().bahasa);
}

export function getIntlLocale(): string {
  return useBahasaStore.getState().bahasa === "en" ? "en-US" : "id-ID";
}

export function pulihkanBahasaTersimpan(): void {
  try {
    const saved = localStorage.getItem(KUNCI_BAHASA);
    if (saved === "en" || saved === "id") {
      useBahasaStore.setState({ bahasa: saved });
    }
  } catch {
    // SSR dan browser tanpa storage menggunakan bahasa awal Indonesia.
  }
}

export function useBahasa() {
  const bahasa = useBahasaStore((state) => state.bahasa);
  const setBahasa = useBahasaStore((state) => state.setBahasa);
  return { bahasa, setBahasa, t };
}

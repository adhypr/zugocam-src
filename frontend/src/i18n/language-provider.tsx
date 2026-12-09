"use client";

import { useEffect, type ReactNode } from "react";
import {
  KUNCI_BAHASA,
  pulihkanBahasaTersimpan,
  useBahasaStore,
} from "./language.store";

// Dipasang hanya pada layout toko agar halaman admin tetap berbahasa Indonesia.
export function LanguageProvider({ children }: { children: ReactNode }) {
  const bahasa = useBahasaStore((state) => state.bahasa);

  useEffect(() => {
    pulihkanBahasaTersimpan();

    function sinkronBahasa(event: StorageEvent) {
      if (event.key === KUNCI_BAHASA) {
        useBahasaStore.setState({
          bahasa: event.newValue === "en" ? "en" : "id",
        });
      }
    }
    window.addEventListener("storage", sinkronBahasa);
    return () => {
      window.removeEventListener("storage", sinkronBahasa);
      // Admin belum dilokalkan; pilihan tersimpan dipulihkan saat kembali ke toko.
      useBahasaStore.setState({ bahasa: "id" });
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = bahasa;
    return () => {
      document.documentElement.lang = "id";
    };
  }, [bahasa]);

  return children;
}

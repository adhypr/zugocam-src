"use client";
import { t } from "@/i18n/language.store";
import { toast } from "sonner";
import { create } from "zustand";

import type { Produk } from "@/features/produk/produk.types";

interface PerbandinganState {
  items: Produk[];
  toggleProduk: (produk: Produk) => void;
  hapusProduk: (productId: string) => void;
  kosongkan: () => void;
}

const MAKSIMAL_BANDINGKAN = 4;

export const usePerbandinganStore = create<PerbandinganState>()((set, get) => ({
  items: [],

  toggleProduk: (produk) => {
    const daftarSaatIni = get().items;
    const sudahAda = daftarSaatIni.some((item) => item.id === produk.id);

    if (sudahAda) {
      set({
        items: daftarSaatIni.filter((item) => item.id !== produk.id),
      });
      return;
    }

    if (daftarSaatIni.length >= MAKSIMAL_BANDINGKAN) {
      toast.info(
        t(`Maksimal ${MAKSIMAL_BANDINGKAN} produk untuk dibandingkan.`),
      );
      return;
    }

    set({
      items: [...daftarSaatIni, produk],
    });
  },

  hapusProduk: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== productId),
    }));
  },

  kosongkan: () => {
    set({ items: [] });
  },
}));

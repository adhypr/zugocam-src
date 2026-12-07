import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { Produk } from "./produk.types";

export interface ItemTerakhirDilihat {
  id: string;
  slug: string;
  name: string;
  price: string;
  imageUrl: string | null;
  categoryName: string;
  viewedAt: string;
}

interface TerakhirDilihatState {
  items: ItemTerakhirDilihat[];
  isHydrated: boolean;
  setHydrated: (value: boolean) => void;
  catatProduk: (produk: Produk) => void;
  kosongkan: () => void;
}

const MAKSIMAL_RIWAYAT = 10;

export const useTerakhirDilihatStore = create<TerakhirDilihatState>()(
  persist(
    (set) => ({
      items: [],
      isHydrated: false,

      setHydrated: (value) => {
        set({ isHydrated: value });
      },

      catatProduk: (produk) => {
        if (!produk.id || !produk.slug) return;

        const baru: ItemTerakhirDilihat = {
          id: produk.id,
          slug: produk.slug,
          name: produk.name,
          price: produk.price,
          imageUrl: produk.imageUrl,
          categoryName: produk.category.name,
          viewedAt: new Date().toISOString(),
        };

        set((state) => ({
          items: [
            baru,
            ...state.items.filter((item) => item.id !== produk.id),
          ].slice(0, MAKSIMAL_RIWAYAT),
        }));
      },

      kosongkan: () => {
        set({ items: [] });
      },
    }),
    {
      name: "zugocam-terakhir-dilihat-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

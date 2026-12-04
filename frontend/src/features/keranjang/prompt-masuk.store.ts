import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { ProdukKeranjang } from "./keranjang.types";

export interface PendingCartItem {
  produk: ProdukKeranjang;
  quantity: number;
}

interface PromptMasukState {
  isOpen: boolean;
  pendingItem: PendingCartItem | null;

  bukaPromptMasuk: (produk: ProdukKeranjang, quantity?: number) => void;
  tutupPromptMasuk: () => void;
  ambilDanHapusPendingItem: () => PendingCartItem | null;
}

/**
 * Menyimpan produk tertunda ketika pengguna tamu mencoba menambahkan barang ke keranjang.
 * Menggunakan sessionStorage agar tetap terjaga saat pengguna berpindah ke halaman /masuk atau /daftar.
 */
export const usePromptMasukStore = create<PromptMasukState>()(
  persist(
    (set, get) => ({
      isOpen: false,
      pendingItem: null,

      bukaPromptMasuk: (produk, quantity = 1) => {
        set({
          isOpen: true,
          pendingItem: {
            produk,
            quantity: Math.max(1, Math.floor(quantity)),
          },
        });
      },

      tutupPromptMasuk: () => {
        set({ isOpen: false });
      },

      ambilDanHapusPendingItem: () => {
        const current = get().pendingItem;
        set({ isOpen: false, pendingItem: null });
        return current;
      },
    }),
    {
      name: "zugocam-pending-cart-v1",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        pendingItem: state.pendingItem,
      }),
    },
  ),
);

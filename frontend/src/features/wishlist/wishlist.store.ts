import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { ItemWishlist, WishlistState } from "./wishlist.types";

/**
 * Store global wishlist ZUGOCAM berbasis localStorage.
 * Sengaja tidak mewajibkan login agar pengunjung tamu tetap bisa menyimpan produk favorit.
 */
export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      isHydrated: false,

      setHydrated: (value) => {
        set({ isHydrated: value });
      },

      toggleItem: (produk, categoryName = null) => {
        if (!produk.id) {
          return false;
        }

        const alreadySaved = get().items.some((item) => item.id === produk.id);

        if (alreadySaved) {
          set((state) => ({
            items: state.items.filter((item) => item.id !== produk.id),
          }));
          return false;
        }

        const baru: ItemWishlist = {
          ...produk,
          categoryName,
          addedAt: new Date().toISOString(),
        };

        set((state) => ({
          items: [baru, ...state.items],
        }));

        return true;
      },

      hapusItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));
      },

      kosongkanWishlist: () => {
        set({ items: [] });
      },
    }),
    {
      name: "zugocam-wishlist-v1",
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

import { create } from "zustand";

import {
  createJSONStorage,
  persist,
} from "zustand/middleware";

import type {
  ItemKeranjang,
  KeranjangState,
} from "./keranjang.types";

import {
  batasiKuantitas,
  normalisasiHarga,
} from "./keranjang.utils";

// Store global keranjang Zugocam.
export const useKeranjangStore =
  create<KeranjangState>()(
    persist(
      (set) => ({
        items: [],

        // Mencegah perbedaan tampilan saat SSR dan browser.
        isHydrated: false,

        // Menandai proses pemulihan data localStorage selesai.
        setHydrated: (value) => {
          set({
            isHydrated: value,
          });
        },

        // Menambahkan produk atau menaikkan jumlah produk yang sudah ada.
        tambahItem: (produk, quantity = 1) => {
          const harga = normalisasiHarga(
            produk.price,
          );

          if (
            !harga ||
            !produk.id ||
            produk.stock < 1
          ) {
            return;
          }

          const jumlahTambahan = batasiKuantitas(
            quantity,
            produk.stock,
          );

          if (jumlahTambahan === 0) {
            return;
          }

          set((state) => {
            const index = state.items.findIndex(
              (item) => item.productId === produk.id,
            );

            if (index >= 0) {
              const items = [...state.items];
              const itemLama = items[index];

              if (!itemLama) {
                return state;
              }

              const stokTerbaru = Math.max(
                0,
                Math.floor(produk.stock),
              );

              const jumlahBaru = Math.min(
                itemLama.quantity + jumlahTambahan,
                stokTerbaru,
                99,
              );

              items[index] = {
                ...itemLama,
                name: produk.name,
                slug: produk.slug,
                sku: produk.sku,
                brand: produk.brand,
                price: harga,
                stock: stokTerbaru,
                imageUrl: produk.imageUrl,
                quantity: jumlahBaru,
              };

              return {
                items: items.filter(
                  (item) => item.quantity > 0,
                ),
              };
            }

            const itemBaru: ItemKeranjang = {
              productId: produk.id,
              name: produk.name,
              slug: produk.slug,
              sku: produk.sku,
              brand: produk.brand,
              price: harga,
              stock: Math.floor(produk.stock),
              imageUrl: produk.imageUrl,
              quantity: jumlahTambahan,
              addedAt: new Date().toISOString(),
            };

            return {
              items: [...state.items, itemBaru],
            };
          });
        },

        // Mengubah kuantitas produk.
        ubahKuantitas: (productId, quantity) => {
          set((state) => ({
            items: state.items
              .map((item) => {
                if (item.productId !== productId) {
                  return item;
                }

                const jumlahBaru = batasiKuantitas(
                  quantity,
                  item.stock,
                );

                return {
                  ...item,
                  quantity: jumlahBaru,
                };
              })
              .filter((item) => item.quantity > 0),
          }));
        },

        // Menghapus produk tertentu dari keranjang.
        hapusItem: (productId) => {
          set((state) => ({
            items: state.items.filter(
              (item) => item.productId !== productId,
            ),
          }));
        },

        // Mengosongkan seluruh isi keranjang.
        kosongkanKeranjang: () => {
          set({
            items: [],
          });
        },
      }),
      {
        name: "zugocam-keranjang-v1",

        storage: createJSONStorage(
          () => localStorage,
        ),

        // Memulihkan keranjang setelah komponen browser siap.
        skipHydration: true,

        // Hanya data produk yang disimpan.
        partialize: (state) => ({
          items: state.items,
        }),

        // Menandai proses hydration setelah penyimpanan dipulihkan.
        onRehydrateStorage: () => (state) => {
          state?.setHydrated(true);
        },
      },
    ),
  );

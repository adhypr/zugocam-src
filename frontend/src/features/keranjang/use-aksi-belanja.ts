"use client";
import { t } from "@/i18n/language.store";

import { useEffect } from "react";

import { toast } from "sonner";

import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";
import { useWishlistStore } from "@/features/wishlist/wishlist.store";

import { useKeranjangStore } from "./keranjang.store";
import type { ProdukKeranjang } from "./keranjang.types";
import { usePromptMasukStore } from "./prompt-masuk.store";

/**
 * Memindahkan produk tertunda (jika ada) ke keranjang setelah pengguna berhasil login/daftar.
 */
export function terapkanPendingCartItem(): boolean {
  const pending = usePromptMasukStore.getState().ambilDanHapusPendingItem();

  if (!pending) {
    return false;
  }

  void useKeranjangStore.persist.rehydrate();
  useKeranjangStore.getState().tambahItem(pending.produk, pending.quantity);

  toast.success(t(`${pending.produk.name} ditambahkan ke keranjang.`));
  return true;
}

/**
 * Hook terpusat untuk aksi wishlist (bebas untuk tamu & pengguna login)
 * dan tambah ke keranjang (wajib login terlebih dahulu seperti BliKamera).
 */
export function useAksiBelanja() {
  const { data: user, isLoading: isAuthLoading } = usePenggunaAktif();

  const wishlistItems = useWishlistStore((state) => state.items);
  const wishlistHydrated = useWishlistStore((state) => state.isHydrated);
  const toggleWishlistStore = useWishlistStore((state) => state.toggleItem);

  const keranjangItems = useKeranjangStore((state) => state.items);
  const keranjangHydrated = useKeranjangStore((state) => state.isHydrated);

  const bukaPromptMasuk = usePromptMasukStore((state) => state.bukaPromptMasuk);

  useEffect(() => {
    if (!useWishlistStore.getState().isHydrated) {
      void Promise.resolve(useWishlistStore.persist.rehydrate()).finally(() => {
        useWishlistStore.getState().setHydrated(true);
      });
    }
    if (!useKeranjangStore.getState().isHydrated) {
      void Promise.resolve(useKeranjangStore.persist.rehydrate()).finally(
        () => {
          useKeranjangStore.getState().setHydrated(true);
        },
      );
    }
  }, []);

  const isAuthenticated = Boolean(user);

  function isInWishlist(productId: string): boolean {
    if (!wishlistHydrated) return false;
    return wishlistItems.some((item) => item.id === productId);
  }

  function toggleWishlist(
    produk: ProdukKeranjang,
    categoryName?: string | null,
  ): boolean {
    const ditambahkan = toggleWishlistStore(produk, categoryName);

    if (ditambahkan) {
      toast.success(t(`${produk.name} disimpan ke wishlist.`));
    } else {
      toast(t(`${produk.name} dihapus dari wishlist.`));
    }

    return ditambahkan;
  }

  function tambahKeKeranjang(produk: ProdukKeranjang, quantity = 1): boolean {
    if (produk.stock < 1) {
      toast.error(t("Stok produk sedang habis."));
      return false;
    }

    if (isAuthLoading) {
      toast.info(t("Sedang memeriksa sesi akun, silakan coba sesaat lagi."));
      return false;
    }

    if (!user) {
      bukaPromptMasuk(produk, quantity);
      return false;
    }

    useKeranjangStore.getState().tambahItem(produk, quantity);
    toast.success(t(`${produk.name} ditambahkan ke keranjang.`));
    return true;
  }

  return {
    user: user ?? null,
    isAuthenticated,
    isAuthLoading,
    wishlistItems: wishlistHydrated ? wishlistItems : [],
    wishlistHydrated,
    keranjangItems: isAuthenticated && keranjangHydrated ? keranjangItems : [],
    keranjangHydrated,
    isInWishlist,
    toggleWishlist,
    tambahKeKeranjang,
  };
}

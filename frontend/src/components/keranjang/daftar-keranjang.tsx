"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";

import { useEffect } from "react";

import Link from "next/link";

import { ArrowRight, Heart, LockKeyhole } from "lucide-react";

import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";
import { useKeranjangStore } from "@/features/keranjang/keranjang.store";

import { KartuKeranjang } from "./kartu-keranjang";

// Daftar seluruh produk dalam keranjang (mewajibkan pengguna login).
export function DaftarKeranjang() {
  const { data: user, isLoading: isAuthLoading } = usePenggunaAktif();

  const items = useKeranjangStore((state) => state.items);
  const isHydrated = useKeranjangStore((state) => state.isHydrated);
  const ubahKuantitas = useKeranjangStore((state) => state.ubahKuantitas);
  const hapusItem = useKeranjangStore((state) => state.hapusItem);

  // Menjalankan hydration satu kali ketika browser siap.
  useEffect(() => {
    if (!useKeranjangStore.getState().isHydrated) {
      void Promise.resolve(useKeranjangStore.persist.rehydrate()).finally(
        () => {
          useKeranjangStore.getState().setHydrated(true);
        },
      );
    }
  }, []);

  if (isAuthLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-none bg-neutral-100"
          />
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center rounded-none border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
          <LockKeyhole className="size-8" />
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-neutral-950">
          <T>{"Masuk untuk melihat keranjang"}</T>
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
          <T>
            {
              "Kamu perlu masuk ke akun ZUGOCAM terlebih dahulu untuk menambahkan produk ke keranjang dan melanjutkan checkout. Daftar wishlist kamu tetap bisa diakses tanpa login."
            }
          </T>
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/masuk?next=%2Fkeranjang"
            className="inline-flex h-11 items-center gap-2 rounded-none bg-[#FFD400] px-5 text-sm font-bold text-[#171717] transition hover:bg-[#E9BD00]"
          >
            <T>{"Masuk ke Akun"}</T>
            <ArrowRight className="size-4" />
          </Link>

          <Link
            href="/wishlist"
            className="inline-flex h-11 items-center gap-2 rounded-none border border-neutral-200 bg-white px-5 text-sm font-bold text-neutral-800 transition hover:border-[#FFD400]"
          >
            <Heart className="size-4" />
            <T>{"Lihat Wishlist"}</T>
          </Link>
        </div>
      </div>
    );
  }

  if (!isHydrated) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-none bg-neutral-100"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-none border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-none bg-yellow-100 text-yellow-700">
          <IkonZugocam nama="keranjang" ukuran={64} />
        </div>

        <h2 className="mt-5 text-xl font-extrabold text-neutral-950">
          <T>{"Keranjang masih kosong"}</T>
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
          <T>
            {
              "Belum ada produk yang kamu pilih. Jelajahi katalog dan temukan perlengkapan kamera favoritmu."
            }
          </T>
        </p>

        <Link
          href="/produk"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-none bg-yellow-400 px-5 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300"
        >
          <T>{"Mulai belanja"}</T>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <KartuKeranjang
          key={item.productId}
          item={item}
          onQuantityChange={(quantity) => {
            ubahKuantitas(item.productId, quantity);
          }}
          onRemove={() => {
            hapusItem(item.productId);
          }}
        />
      ))}
    </div>
  );
}

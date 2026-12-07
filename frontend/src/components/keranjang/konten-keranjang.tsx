"use client";

import Link from "next/link";

import { ArrowRight, Heart, LockKeyhole } from "lucide-react";

import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";

import { DaftarKeranjang } from "./daftar-keranjang";
import { RingkasanKeranjang } from "./ringkasan-keranjang";

/**
 * Mengatur tampilan keranjang:
 * - Jika belum login: hanya tampilkan ajakan masuk (tanpa tabel ringkasan belanja).
 * - Jika sudah login: tampilkan daftar produk dan ringkasan belanja dua kolom.
 */
export function KontenKeranjang() {
  const { data: user, isLoading: isAuthLoading } = usePenggunaAktif();

  if (isAuthLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-none bg-neutral-100" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-none border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <div className="flex size-16 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
            <LockKeyhole className="size-8" />
          </div>

          <h2 className="mt-5 text-xl font-extrabold text-neutral-950">
            Masuk untuk melihat keranjang
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
            Kamu perlu masuk ke akun ZUGOCAM terlebih dahulu untuk menambahkan
            produk ke keranjang dan melanjutkan checkout. Daftar wishlist kamu
            tetap bisa diakses tanpa login.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/masuk?next=%2Fkeranjang"
              className="inline-flex h-11 items-center gap-2 rounded-none bg-[#FFD400] px-5 text-sm font-bold text-[#171717] transition hover:bg-[#E9BD00]"
            >
              Masuk ke Akun
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="/wishlist"
              className="inline-flex h-11 items-center gap-2 rounded-none border border-neutral-200 bg-white px-5 text-sm font-bold text-neutral-800 transition hover:border-[#FFD400]"
            >
              <Heart className="size-4" />
              Lihat Wishlist
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <div>
        <DaftarKeranjang />
      </div>

      <div className="lg:sticky lg:top-24">
        <RingkasanKeranjang />
      </div>
    </section>
  );
}

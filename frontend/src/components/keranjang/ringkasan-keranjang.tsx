"use client";

import { useEffect } from "react";
import Link from "next/link";

import { ArrowRight, ShieldCheck } from "lucide-react";

import { formatRupiah } from "@/lib/format-rupiah";

import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";
import { useKeranjangStore } from "@/features/keranjang/keranjang.store";

import {
  hitungJumlahItem,
  hitungSubtotalKeranjang,
} from "@/features/keranjang/keranjang.utils";

// Ringkasan nilai keranjang (hanya tampil ketika pengguna sudah login).
export function RingkasanKeranjang() {
  const { data: user, isLoading: isAuthLoading } = usePenggunaAktif();

  const items = useKeranjangStore((state) => state.items);
  const isHydrated = useKeranjangStore((state) => state.isHydrated);

  useEffect(() => {
    if (!useKeranjangStore.getState().isHydrated) {
      void Promise.resolve(useKeranjangStore.persist.rehydrate()).finally(
        () => {
          useKeranjangStore.getState().setHydrated(true);
        },
      );
    }
  }, []);

  if (isAuthLoading || !user) {
    return null;
  }

  const jumlahItem = hitungJumlahItem(items);
  const subtotal = hitungSubtotalKeranjang(items);

  // Ongkir MVP sementara gratis.
  const ongkir = 0;

  const total = subtotal + ongkir;

  return (
    <aside className="rounded-none border border-neutral-200 bg-white p-5 shadow-2xs">
      <h2 className="text-lg font-extrabold text-neutral-950">
        Ringkasan belanja
      </h2>

      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-500">Jumlah produk</span>

          <span className="font-semibold text-neutral-900">
            {isHydrated ? jumlahItem : "—"} item
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-500">Subtotal</span>

          <span className="font-semibold tabular-nums text-neutral-900">
            {isHydrated ? formatRupiah(subtotal) : "—"}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-500">Ongkos kirim</span>

          <span className="font-semibold text-green-700">Gratis</span>
        </div>

        <div className="border-t border-dashed border-neutral-200 pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-neutral-900">
              Total belanja
            </span>

            <span className="text-xl font-extrabold tabular-nums text-neutral-950">
              {isHydrated ? formatRupiah(total) : "—"}
            </span>
          </div>
        </div>
      </div>

      <Link
        href="/checkout"
        aria-disabled={!isHydrated || items.length === 0}
        className={`mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-none text-sm font-bold transition ${
          isHydrated && items.length > 0
            ? "bg-yellow-400 text-neutral-950 hover:bg-yellow-300"
            : "pointer-events-none bg-neutral-200 text-neutral-400"
        }`}
      >
        Lanjut checkout
        <ArrowRight className="size-4" />
      </Link>

      <div className="mt-5 flex items-start gap-2 rounded-none bg-neutral-50 p-3">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-600" />

        <p className="text-[11px] leading-5 text-neutral-500">
          Harga dan ketersediaan produk akan diverifikasi kembali oleh server
          saat checkout.
        </p>
      </div>
    </aside>
  );
}

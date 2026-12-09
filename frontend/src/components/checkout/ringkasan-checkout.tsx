"use client";
import { T } from "@/i18n/text";

import Image from "next/image";

import { Package, ShieldCheck } from "lucide-react";

import { formatRupiah } from "@/lib/format-rupiah";

import type { ItemKeranjang } from "@/features/keranjang/keranjang.types";

import { hitungSubtotalKeranjang } from "@/features/keranjang/keranjang.utils";

// Properti ringkasan checkout.
interface RingkasanCheckoutProps {
  readonly items: ItemKeranjang[];
  readonly isSubmitting: boolean;
  readonly onSubmit: () => void;
}

// Ringkasan final checkout.
export function RingkasanCheckout({
  items,
  isSubmitting,
  onSubmit,
}: RingkasanCheckoutProps) {
  const subtotal = hitungSubtotalKeranjang(items);

  // Ongkir sementara gratis pada MVP.
  const ongkir = 0;

  const total = subtotal + ongkir;

  return (
    <aside className="rounded-2xl border border-neutral-200 bg-white p-5">
      <h2 className="text-lg font-extrabold text-neutral-950">
        <T>{"Ringkasan pesanan"}</T>
      </h2>

      <div className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
        {items.map((item) => (
          <div key={item.productId} className="flex items-start gap-3">
            <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="56px"
                  unoptimized
                  className="object-contain p-1"
                />
              ) : (
                <Package className="size-5 text-neutral-400" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-semibold text-neutral-900">
                {item.name}
              </p>

              <p className="mt-1 text-[11px] text-neutral-400">
                {item.quantity} × {formatRupiah(item.price)}
              </p>
            </div>

            <p className="shrink-0 text-xs font-bold tabular-nums text-neutral-900">
              {formatRupiah(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-3 border-t border-neutral-100 pt-4">
        <div className="flex justify-between text-sm">
          <span className="text-neutral-500">Subtotal</span>

          <span className="font-semibold tabular-nums text-neutral-900">
            {formatRupiah(subtotal)}
          </span>
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-neutral-500">
            <T>{"Ongkos kirim"}</T>
          </span>

          <span className="font-semibold text-green-700">
            <T>{"Gratis"}</T>
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-dashed border-neutral-200 pt-4">
          <span className="text-sm font-bold text-neutral-900">
            <T>{"Total pembayaran"}</T>
          </span>

          <span className="text-xl font-extrabold tabular-nums text-neutral-950">
            {formatRupiah(total)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting || items.length === 0}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-4 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <T>{isSubmitting ? "Memproses pesanan..." : "Buat pesanan"}</T>
      </button>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-neutral-50 p-3">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-600" />

        <p className="text-[10px] leading-5 text-neutral-500">
          <T>
            {
              "Total akhir dihitung kembali oleh server. Perubahan harga atau stok dapat memengaruhi keberhasilan checkout."
            }
          </T>
        </p>
      </div>
    </aside>
  );
}

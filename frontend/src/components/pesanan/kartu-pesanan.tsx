"use client";
import { getIntlLocale } from "@/i18n/language.store";
import { useBahasa } from "@/i18n/language.store";

import { T } from "@/i18n/text";

import Link from "next/link";

import { ArrowRight, CalendarDays, Package } from "lucide-react";

import { formatRupiah } from "@/lib/format-rupiah";

import type { Pesanan } from "@/features/pesanan/pesanan.types";

import { StatusPesanan } from "./status-pesanan";

// Properti kartu pesanan.
interface KartuPesananProps {
  readonly order: Pesanan;
}

// Format tanggal untuk tampilan pelanggan.
function formatTanggal(tanggal: string): string {
  return new Intl.DateTimeFormat(getIntlLocale(), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(tanggal));
}

// Kartu satu riwayat pesanan.
export function KartuPesanan({ order }: KartuPesananProps) {
  useBahasa();

  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-300 hover:shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            <T>{"Nomor pesanan"}</T>
          </p>

          <p className="mt-1 text-sm font-extrabold text-neutral-950">
            {order.orderNumber}
          </p>

          <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-500">
            <CalendarDays className="size-3.5" />
            {formatTanggal(order.createdAt)}
          </p>
        </div>

        <StatusPesanan status={order.status} />
      </div>

      <div className="my-5 flex items-center gap-3 border-y border-neutral-100 py-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500">
          <Package className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-neutral-900">
            {order.items.length}
            <T>{" jenis produk"}</T>
          </p>

          <p className="mt-1 text-xs text-neutral-500">
            {order.items.reduce((total, item) => total + item.quantity, 0)}
            <T> </T>
            <T>{"unit produk"}</T>
          </p>
        </div>

        <div className="text-right">
          <p className="text-[10px] text-neutral-400">
            <T>{"Total pesanan"}</T>
          </p>

          <p className="mt-1 text-sm font-extrabold tabular-nums text-neutral-950">
            {formatRupiah(Number(order.grandTotal))}
          </p>
        </div>
      </div>

      <Link
        href={`/pesanan/${encodeURIComponent(order.id)}`}
        className="flex items-center justify-between text-xs font-bold text-neutral-700 transition hover:text-yellow-700"
      >
        <T>{"Lihat detail pesanan"}</T>
        <ArrowRight className="size-4" />
      </Link>
    </article>
  );
}

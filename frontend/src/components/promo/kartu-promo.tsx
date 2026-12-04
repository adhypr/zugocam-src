"use client";

import {
  CalendarDays,
  Check,
  Copy,
  Gift,
  Tag,
} from "lucide-react";

import { useState } from "react";

import { toast } from "sonner";

import type {
  PromoPublic,
} from "../../features/promo/promo.types";

// Properti kartu promo.
interface KartuPromoProps {
  readonly promo: PromoPublic;
}

// Format nominal Rupiah.
const formatRupiah = (nilai: string | number): string => {
  const angka = Number(nilai);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(angka) ? angka : 0);
};

// Format tanggal promo.
const formatTanggal = (tanggal: string): string => {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(tanggal));
};

export function KartuPromo({
  promo,
}: KartuPromoProps) {
  const [tersalin, setTersalin] = useState(false);

  const diskon =
    promo.discountType === "PERCENTAGE"
      ? `${Number(promo.discountValue)}%`
      : formatRupiah(promo.discountValue);

  // Menyalin kode promo ke clipboard.
  async function salinKode(): Promise<void> {
    try {
      await navigator.clipboard.writeText(promo.code);

      setTersalin(true);

      toast.success("Kode promo berhasil disalin.");

      window.setTimeout(() => {
        setTersalin(false);
      }, 2000);
    } catch {
      toast.error(
        "Kode promo tidak dapat disalin. Silakan salin secara manual.",
      );
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
      <div className="relative flex min-h-40 items-center justify-center overflow-hidden bg-linear-to-br from-yellow-300 via-amber-400 to-orange-400 p-6">
        {promo.imageUrl ? (
          <img
            src={promo.imageUrl}
            alt={promo.name}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <>
            <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/20" />

            <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/20" />

            <div className="relative flex flex-col items-center text-center text-neutral-950">
              <Gift className="mb-2 h-9 w-9" />

              <span className="text-sm font-semibold uppercase tracking-[0.2em]">
                Special Offer
              </span>

              <span className="mt-1 text-4xl font-black">
                {diskon}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300">
            Promo ZUGOCAM
          </span>

          {promo.discountType === "PERCENTAGE" && (
            <span className="text-xs font-medium text-neutral-500">
              Diskon persentase
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-neutral-900 dark:text-white">
          {promo.name}
        </h3>

        {promo.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
            {promo.description}
          </p>
        )}

        <div className="mt-4 space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 shrink-0 text-amber-500" />

            <span>
              Minimum belanja{" "}
              <strong className="font-semibold text-neutral-800 dark:text-neutral-200">
                {formatRupiah(promo.minPurchase)}
              </strong>
            </span>
          </div>

          {promo.maxDiscount && (
            <div className="flex items-center gap-2">
              <Gift className="h-4 w-4 shrink-0 text-amber-500" />

              <span>
                Maksimum diskon{" "}
                <strong className="font-semibold text-neutral-800 dark:text-neutral-200">
                  {formatRupiah(promo.maxDiscount)}
                </strong>
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-amber-500" />

            <span>
              Berlaku sampai{" "}
              <strong className="font-semibold text-neutral-800 dark:text-neutral-200">
                {formatTanggal(promo.endsAt)}
              </strong>
            </span>
          </div>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-amber-400 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-950/30">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                Kode promo
              </p>

              <p className="truncate font-mono text-base font-bold tracking-wider text-neutral-900 dark:text-white">
                {promo.code}
              </p>
            </div>

            <button
              type="button"
              onClick={salinKode}
              aria-label="Salin kode promo"
              className="flex shrink-0 items-center gap-2 rounded-lg bg-neutral-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
            >
              {tersalin ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}

              {tersalin ? "Tersalin" : "Salin"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default KartuPromo;

"use client";
import { getIntlLocale } from "@/i18n/language.store";
import { useBahasa } from "@/i18n/language.store";

import { T } from "@/i18n/text";

import { CheckCircle2, Tag } from "lucide-react";

import type { PromoValidationResult } from "../../features/promo/promo.types";

interface RingkasanDiskonProps {
  readonly subtotal: number;
  readonly promo: PromoValidationResult | null;
  readonly onRemove?: () => void;
}

const formatRupiah = (nilai: number): string => {
  return new Intl.NumberFormat(getIntlLocale(), {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
};

export function RingkasanDiskon({
  subtotal,
  promo,
  onRemove,
}: RingkasanDiskonProps) {
  useBahasa();

  if (!promo) {
    return null;
  }

  const perhitungan = promo.calculation;

  return (
    <section className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />

          <h3 className="font-semibold text-emerald-900 dark:text-emerald-300">
            <T>{"Promo diterapkan"}</T>
          </h3>
        </div>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs font-semibold text-rose-600 transition hover:text-rose-700"
          >
            <T>{"Hapus"}</T>
          </button>
        )}
      </div>

      <div className="mb-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2 dark:bg-neutral-900">
        <Tag className="h-4 w-4 text-emerald-600" />

        <span className="font-mono text-sm font-bold tracking-wider text-neutral-900 dark:text-white">
          {promo.promo.code}
        </span>

        <span className="ml-auto text-xs text-neutral-500">
          {promo.promo.name}
        </span>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between gap-3 text-neutral-600 dark:text-neutral-400">
          <span>Subtotal</span>

          <span className="font-medium text-neutral-900 dark:text-white">
            {formatRupiah(subtotal)}
          </span>
        </div>

        <div className="flex justify-between gap-3 text-emerald-700 dark:text-emerald-400">
          <span>
            <T>{"Potongan promo"}</T>
          </span>

          <span className="font-semibold">
            - {formatRupiah(perhitungan.discountAmount)}
          </span>
        </div>

        <div className="border-t border-emerald-200 pt-3 dark:border-emerald-900">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-neutral-900 dark:text-white">
              <T>{"Subtotal setelah diskon"}</T>
            </span>

            <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
              {formatRupiah(perhitungan.payableAmount)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RingkasanDiskon;

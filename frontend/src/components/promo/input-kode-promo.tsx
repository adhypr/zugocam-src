"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { CheckCircle2, LoaderCircle, Tag, X } from "lucide-react";

import { useState } from "react";

import type { SubmitEvent } from "react";

import { useValidasiPromo } from "../../features/promo/promo.hooks";

import type { PromoValidationResult } from "../../features/promo/promo.types";

// Properti input kode promo.
interface InputKodePromoProps {
  readonly subtotal: number;
  readonly promoDiterapkan?: PromoValidationResult | null;
  readonly onApply: (result: PromoValidationResult) => void;
  readonly onRemove: () => void;
}

export function InputKodePromo({
  subtotal,
  promoDiterapkan = null,
  onApply,
  onRemove,
}: InputKodePromoProps) {
  const { t } = useBahasa();

  const [kode, setKode] = useState("");

  const validasiPromo = useValidasiPromo();

  // Memvalidasi dan menerapkan kode promo.
  async function handleSubmit(
    event: SubmitEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const kodeBersih = kode.trim().toUpperCase();

    if (!kodeBersih) {
      return;
    }

    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      return;
    }

    try {
      const hasil = await validasiPromo.mutateAsync({
        code: kodeBersih,
        subtotal,
      });

      onApply(hasil);

      setKode("");
    } catch {
      // Pesan kegagalan ditampilkan melalui hook.
    }
  }

  if (promoDiterapkan) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

            <div className="min-w-0">
              <p className="font-semibold text-emerald-900 dark:text-emerald-300">
                <T>{"Promo berhasil diterapkan"}</T>
              </p>

              <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-400">
                {promoDiterapkan.promo.name}
              </p>

              <p className="mt-1 font-mono text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                {promoDiterapkan.promo.code}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRemove}
            aria-label={t("Hapus promo")}
            className="rounded-lg p-2 text-emerald-700 transition hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-900/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="mb-3 flex items-center gap-2">
        <Tag className="h-5 w-5 text-amber-500" />

        <h3 className="font-semibold text-neutral-900 dark:text-white">
          <T>{"Gunakan kode promo"}</T>
        </h3>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={kode}
          onChange={(event) => setKode(event.target.value.toUpperCase())}
          placeholder={t("Masukkan kode promo")}
          maxLength={50}
          autoComplete="off"
          disabled={validasiPromo.isPending}
          className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-3 font-mono text-sm uppercase outline-none transition placeholder:font-sans placeholder:normal-case focus:border-amber-500 focus:ring-2 focus:ring-amber-100 disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:ring-amber-950"
        />

        <button
          type="submit"
          disabled={
            !kode.trim() ||
            validasiPromo.isPending ||
            !Number.isSafeInteger(subtotal) ||
            subtotal <= 0
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-neutral-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-amber-400 dark:text-neutral-950 dark:hover:bg-amber-300"
        >
          {validasiPromo.isPending && (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          )}

          <T>{validasiPromo.isPending ? "Memeriksa..." : "Gunakan"}</T>
        </button>
      </div>

      <p className="mt-2 text-xs text-neutral-500">
        <T>
          {"Pastikan kode promo masih berlaku dan memenuhi minimum belanja."}
        </T>
      </p>
    </form>
  );
}

export default InputKodePromo;

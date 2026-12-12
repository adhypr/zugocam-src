"use client";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { Check } from "lucide-react";

export type LangkahCheckout = 1 | 2 | 3 | 4 | 5;

interface StepperCheckoutProps {
  /** 1: Keranjang, 2: Pengiriman, 3: Konfirmasi, 4: Pembayaran, 5: Semua selesai */
  readonly langkahAktif: LangkahCheckout;
  readonly onKlikLangkah?: (nomor: 1 | 2 | 3 | 4) => void;
}

const DAFTAR_LANGKAH = [
  { nomor: 1, label: "KERANJANG" },
  { nomor: 2, label: "PENGIRIMAN" },
  { nomor: 3, label: "KONFIRMASI" },
  { nomor: 4, label: "PEMBAYARAN" },
] as const;

export function StepperCheckout({
  langkahAktif,
  onKlikLangkah,
}: StepperCheckoutProps) {
  const { t } = useBahasa();

  return (
    <nav
      aria-label={t("Tahapan checkout")}
      className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
    >
      {DAFTAR_LANGKAH.map((langkah) => {
        const selesai = langkah.nomor < langkahAktif;
        const aktif = langkah.nomor === langkahAktif;
        const bisaDiklik = selesai && Boolean(onKlikLangkah);

        const kelasKontainer = `inline-flex min-h-11 items-center gap-2 rounded-none border px-2 sm:px-3 py-1.5 text-[11px] font-black uppercase tracking-wide transition ${
          aktif
            ? "border-[#171717] bg-[#FFD400] text-[#171717]"
            : selesai
              ? `border-[#171717] bg-white text-[#171717] ${bisaDiklik ? "cursor-pointer hover:bg-[#FFFBEB]" : ""}`
              : "border-[#D4D4D4] bg-white text-[#737373]"
        }`;

        const isi = (
          <>
            <span
              className={`flex size-5 shrink-0 items-center justify-center rounded-none text-[10px] font-black ${
                aktif
                  ? "bg-[#171717] text-[#FFD400]"
                  : selesai
                    ? "bg-[#171717] text-white"
                    : "border border-[#D4D4D4] bg-[#F9FAFB] text-[#737373]"
              }`}
            >
              {selesai ? (
                <Check className="size-3 stroke-[3]" />
              ) : (
                langkah.nomor
              )}
            </span>
            <span>
              <T>{langkah.label}</T>
            </span>
            {selesai && <Check className="size-3.5 text-[#171717]" />}
          </>
        );

        if (bisaDiklik) {
          return (
            <button
              key={langkah.nomor}
              type="button"
              onClick={() => onKlikLangkah?.(langkah.nomor)}
              className={kelasKontainer}
            >
              {isi}
            </button>
          );
        }

        return (
          <div key={langkah.nomor} className={kelasKontainer}>
            {isi}
          </div>
        );
      })}
    </nav>
  );
}

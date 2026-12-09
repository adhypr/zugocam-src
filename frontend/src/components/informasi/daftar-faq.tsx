"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useMemo, useState } from "react";

import { ChevronDown, ChevronUp, Search, X } from "lucide-react";

import {
  DAFTAR_FAQ,
  FAQ_KATEGORI,
  FAQ_LABEL_MAP,
  type FaqKategori,
} from "@/features/informasi/bantuan.data";

/**
 * Daftar FAQ interaktif dengan pencarian, filter kategori, dan kartu akordeon
 * yang memakai sumber data terpusat bersama halaman Pusat Bantuan.
 */
export function DaftarFaq() {
  const { t, bahasa } = useBahasa();

  const [kategoriAktif, setKategoriAktif] = useState<"ALL" | FaqKategori>(
    "ALL",
  );
  const [kataKunci, setKataKunci] = useState("");
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);

  const daftarTersaring = useMemo(() => {
    const query = kataKunci.trim().toLowerCase();

    return DAFTAR_FAQ.filter((item) => {
      const cocokKategori =
        kategoriAktif === "ALL" || item.category === kategoriAktif;
      if (!cocokKategori) return false;
      if (!query) return true;

      return (
        t(item.question).toLowerCase().includes(query) ||
        t(item.answer).toLowerCase().includes(query) ||
        t(FAQ_LABEL_MAP[item.category]).toLowerCase().includes(query)
      );
    });
  }, [kategoriAktif, kataKunci, bahasa, t]);

  function toggleItem(id: string) {
    setCollapsedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="space-y-4">
      {/* Input Cari FAQ */}
      <div className="relative">
        <Search
          size={15}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737987]"
        />
        <label htmlFor="faq-search-input" className="sr-only">
          <T>{"Cari pertanyaan di FAQ"}</T>
        </label>
        <input
          id="faq-search-input"
          type="text"
          value={kataKunci}
          onChange={(event) => setKataKunci(event.target.value)}
          placeholder={t(
            "Cari pertanyaan (mis. garansi, pre-order, qris, ongkir)...",
          )}
          className="h-11 w-full rounded-none border border-[#E5E7EB] bg-white pl-10 pr-9 text-xs text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:outline-none"
        />
        {kataKunci && (
          <button
            type="button"
            onClick={() => setKataKunci("")}
            aria-label={t("Hapus pencarian FAQ")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737987] hover:text-[#171717]"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filter Kategori */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setKategoriAktif("ALL")}
          className={`rounded-none border px-3 py-1.5 text-xs font-extrabold transition-colors ${
            kategoriAktif === "ALL"
              ? "border-[#171717] bg-[#171717] text-[#FFD400]"
              : "border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] hover:border-[#FFD400] hover:bg-[#FFFBEB]"
          }`}
        >
          <T>{"Semua ("}</T>
          <T>{DAFTAR_FAQ.length}</T>)
        </button>

        {FAQ_KATEGORI.map((kat) => {
          const jumlah = DAFTAR_FAQ.filter(
            (item) => item.category === kat.value,
          ).length;

          if (jumlah === 0) return null;

          const aktif = kategoriAktif === kat.value;

          return (
            <button
              key={kat.value}
              type="button"
              onClick={() => setKategoriAktif(kat.value)}
              className={`rounded-none border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                aktif
                  ? "border-[#171717] bg-[#171717] text-[#FFD400]"
                  : "border-[#E5E7EB] bg-[#F7F8FA] text-[#171717] hover:border-[#FFD400] hover:bg-[#FFFBEB]"
              }`}
            >
              <T>{kat.label}</T> (<T>{jumlah}</T>)
            </button>
          );
        })}
      </div>

      {/* Daftar Pertanyaan */}
      {daftarTersaring.length === 0 ? (
        <div className="rounded-none border border-[#E5E7EB] bg-[#FAFAFB] p-6 text-center">
          <p className="text-xs font-bold text-[#171717]">
            <T>{"Pertanyaan yang cocok tidak ditemukan."}</T>
          </p>
          <button
            type="button"
            onClick={() => {
              setKategoriAktif("ALL");
              setKataKunci("");
            }}
            className="mt-3 rounded-none border border-[#171717] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#171717] hover:bg-[#FFD400]"
          >
            <T>{"Tampilkan Semua FAQ"}</T>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {daftarTersaring.map((item) => {
            const terbuka = !collapsedIds.includes(item.id);

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-none border border-[#E5E7EB] bg-white transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={terbuka}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FFFDF2]"
                >
                  <div className="space-y-0.5">
                    <span className="block text-[10px] font-black uppercase tracking-wider text-[#9A7D00]">
                      <T>{FAQ_LABEL_MAP[item.category]}</T>
                    </span>
                    <span className="text-xs font-extrabold text-[#171717] sm:text-[13px]">
                      <T>{item.question}</T>
                    </span>
                  </div>

                  {terbuka ? (
                    <ChevronUp className="size-4 shrink-0 text-[#525866]" />
                  ) : (
                    <ChevronDown className="size-4 shrink-0 text-[#525866]" />
                  )}
                </button>

                {terbuka && (
                  <div className="border-t border-[#F1F3F5] px-5 py-4 text-xs leading-relaxed text-[#525866]">
                    <T>{item.answer}</T>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

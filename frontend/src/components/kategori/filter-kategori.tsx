"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import type { FormEvent } from "react";
import { Search, X } from "lucide-react";

interface FilterKategoriProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onSearch: () => void;
  readonly totalKategori: number;
}

export function FilterKategori({
  value,
  onChange,
  onSearch,
  totalKategori,
}: FilterKategoriProps) {
  const { t } = useBahasa();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch();
  }

  function handleReset() {
    onChange("");
    onSearch();
  }

  return (
    <div className="flex flex-col gap-4 rounded-none border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            <T>{"Pilih Kategori ("}</T>
            {totalKategori})
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#737373]">
          <T>
            {
              "Klik salah satu kartu kategori untuk langsung melihat daftar produknya di bawah, atau cari nama kategori tertentu."
            }
          </T>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        role="search"
        className="flex w-full gap-2 sm:max-w-sm"
      >
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-none border border-[#D4D4D4] bg-white px-3 transition-colors focus-within:border-[#171717]">
          <Search size={16} className="shrink-0 text-[#737373]" />
          <span className="sr-only">
            <T>{"Cari kategori"}</T>
          </span>
          <input
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={t("Cari nama kategori...")}
            className="w-full bg-transparent text-xs text-[#171717] outline-none placeholder:text-[#9CA3AF]"
          />
          {value && (
            <button
              type="button"
              onClick={handleReset}
              aria-label={t("Hapus pencarian")}
              className="shrink-0 text-[#737373] hover:text-[#171717]"
            >
              <X size={15} />
            </button>
          )}
        </label>

        <button
          type="submit"
          className="h-10 shrink-0 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <T>{"Cari"}</T>
        </button>
      </form>
    </div>
  );
}

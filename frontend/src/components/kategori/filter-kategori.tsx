"use client";

import type {
  SubmitEvent,
} from "react";

import {
  Search,
  X,
} from "lucide-react";

// Properti filter kategori.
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
  // Menangani pencarian kategori.
  function handleSubmit(
    event: SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    onSearch();
  }

  // Menghapus kata kunci pencarian.
  function handleReset() {
    onChange("");
    onSearch();
  }

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-[#171717]">
          Jelajahi Kategori
        </h2>

        <p className="mt-1 text-sm text-[#737987]">
          Temukan perlengkapan fotografi berdasarkan kategori.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        role="search"
        className="flex w-full gap-2 sm:max-w-md"
      >
        <label className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#E5E7EB] px-4 transition-colors focus-within:border-[#D6AC00] focus-within:ring-2 focus-within:ring-[#FFD400]/20">
          <Search
            size={19}
            className="shrink-0 text-[#858B96]"
          />

          <span className="sr-only">
            Cari kategori
          </span>

          <input
            type="search"
            value={value}
            onChange={(event) =>
              onChange(event.target.value)
            }
            placeholder="Cari kategori..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#A0A5AF]"
          />

          {value && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Hapus pencarian"
              className="shrink-0 text-[#858B96] hover:text-[#171717]"
            >
              <X size={17} />
            </button>
          )}
        </label>

        <button
          type="submit"
          className="flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-[#FFD400] px-5 text-sm font-bold text-[#171717] transition-colors hover:bg-[#E9BD00]"
        >
          <Search size={17} />
          Cari
        </button>
      </form>

      <span className="text-xs font-semibold text-[#737987] sm:hidden">
        {totalKategori} kategori ditemukan
      </span>
    </div>
  );
}

"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Newspaper,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import {
  useDaftarArtikel,
  useKategoriArtikel,
} from "@/features/artikel/artikel.hooks";
import type { ParameterDaftarArtikel } from "@/features/artikel/artikel.types";

import { KartuArtikel } from "./kartu-artikel";
import { KategoriArtikel } from "./kategori-artikel";

const ARTIKEL_PER_HALAMAN = 10;

const KATEGORI_DEFAULT = [
  "SHOOT GUIDES",
  "GEAR REVIEW",
  "STORE NEWS",
  "TIPS & CARE",
] as const;

function buildPageRange(
  currentPage: number,
  totalPages: number,
): (number | "ellipsis-left" | "ellipsis-right")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "ellipsis-left" | "ellipsis-right")[] = [1];

  if (currentPage > 3) {
    pages.push("ellipsis-left");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
}

/**
 * Daftar artikel ZUGOCAM dengan toolbar filter kategori, search bar debounced,
 * pengurutan, state kosong yang bersih, serta paginasi 10 artikel per halaman.
 */
export function DaftarArtikel() {
  const { t } = useBahasa();

  const [kataKunciInput, setKataKunciInput] = useState("");
  const [kataKunci, setKataKunci] = useState("");
  const [kategori, setKategori] = useState<string | null>(null);
  const [urutan, setUrutan] = useState<"terbaru" | "terlama">("terbaru");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = kataKunciInput.trim();
      setKataKunci((prev) => {
        if (prev !== trimmed) {
          setPage(1);
        }
        return trimmed;
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [kataKunciInput]);

  const { data: kategoriResponse, isLoading: kategoriLoading } =
    useKategoriArtikel();

  const parameter: ParameterDaftarArtikel = {
    page,
    limit: ARTIKEL_PER_HALAMAN,
    sort: urutan,
    ...(kataKunci ? { q: kataKunci } : {}),
    ...(kategori ? { category: kategori } : {}),
  };

  const { data, isLoading, isError, isFetching, refetch } =
    useDaftarArtikel(parameter);

  const artikel = data?.data ?? [];
  const meta = data?.meta;

  const kategoriApi = kategoriResponse?.data ?? [];
  const daftarKategori =
    kategoriApi.length > 0 ? kategoriApi : [...KATEGORI_DEFAULT];

  const totalItems = meta?.totalItems ?? artikel.length;
  const totalPages = Math.max(1, meta?.totalPages ?? 1);
  const currentPage = Math.min(Math.max(1, meta?.page ?? page), totalPages);
  const pageNumbers = buildPageRange(currentPage, totalPages);

  function pilihKategori(nilai: string | null) {
    setKategori(nilai);
    setPage(1);
  }

  function ubahUrutan(nilai: "terbaru" | "terlama") {
    setUrutan(nilai);
    setPage(1);
  }

  function resetSemuaFilter() {
    setKategori(null);
    setKataKunci("");
    setKataKunciInput("");
    setUrutan("terbaru");
    setPage(1);
  }

  const hasFilter = Boolean(kategori || kataKunci);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pt-8">
      {/* Toolbar Filter Kategori, Search Bar & Urutan */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-2xs lg:flex-row lg:items-center">
        <KategoriArtikel
          categories={daftarKategori}
          selected={kategori}
          totalCount={totalItems}
          onSelect={pilihKategori}
          disabled={kategoriLoading && kategoriApi.length > 0}
        />

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={kataKunciInput}
              onChange={(event) => setKataKunciInput(event.target.value)}
              maxLength={100}
              placeholder={t("Cari artikel atau topik...")}
              aria-label={t("Cari artikel atau topik")}
              className="w-full rounded-xl border border-gray-200 bg-[#F4F5F7] py-2 pl-10 pr-8 text-xs text-[#171717] placeholder:text-gray-400 transition-colors focus:border-[#FFD400] focus:bg-white focus:outline-none"
            />
            {kataKunciInput && (
              <button
                type="button"
                onClick={() => {
                  setKataKunciInput("");
                  setKataKunci("");
                  setPage(1);
                }}
                aria-label={t("Bersihkan pencarian")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#171717]"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label={t("Urutkan artikel")}
            value={urutan}
            onChange={(event) =>
              ubahUrutan(event.target.value as "terbaru" | "terlama")
            }
            className="shrink-0 rounded-xl border border-gray-200 bg-[#F4F5F7] px-3 py-2 text-xs font-bold text-[#171717] transition-colors focus:border-[#FFD400] focus:bg-white focus:outline-none"
          >
            <option value="terbaru">
              <T>{"Terbaru"}</T>
            </option>
            <option value="terlama">
              <T>{"Terlama"}</T>
            </option>
          </select>
        </div>
      </div>

      {kataKunci && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200/80 bg-white px-4 py-2.5 text-xs">
          <p className="text-gray-600">
            <T>{"Menampilkan hasil untuk"}</T>
            <T> </T>
            <strong className="text-[#171717]">{kataKunci}</strong>
          </p>
          <button
            type="button"
            onClick={() => {
              setKataKunci("");
              setKataKunciInput("");
              setPage(1);
            }}
            className="font-bold text-[#C99700] hover:underline"
          >
            <T>{"Hapus pencarian"}</T>
          </button>
        </div>
      )}

      {isLoading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-2xl border border-gray-200/80 bg-white"
            />
          ))}
        </div>
      )}

      {!isLoading && (
        <>
          {isFetching && artikel.length > 0 && (
            <p className="text-xs text-gray-400">
              <T>{"Memperbarui artikel..."}</T>
            </p>
          )}

          {artikel.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {artikel.map((item) => (
                <KartuArtikel key={item.id} artikel={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center shadow-2xs">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#171717]">
                <Newspaper className="size-7" />
              </div>

              <h2 className="mt-5 text-base font-black text-[#171717]">
                <T>
                  {hasFilter
                    ? "Artikel tidak ditemukan"
                    : "Belum ada artikel saat ini"}
                </T>
              </h2>

              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-gray-500">
                <T>
                  {hasFilter
                    ? "Belum ada artikel yang cocok dengan kata kunci atau kategori yang kamu pilih."
                    : "Konten artikel dan panduan foto ZUGOCAM masih dikosongkan dan akan segera tersedia."}
                </T>
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {hasFilter && (
                  <button
                    type="button"
                    onClick={resetSemuaFilter}
                    className="rounded-full bg-[#FFD400] px-5 py-2.5 text-xs font-extrabold text-[#171717] transition-colors hover:bg-[#E9BD00]"
                  >
                    <T>{"Tampilkan semua artikel"}</T>
                  </button>
                )}

                {isError && (
                  <button
                    type="button"
                    onClick={() => {
                      void refetch();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-xs font-bold text-[#171717] transition-colors hover:border-[#FFD400]"
                  >
                    <RefreshCw className="size-3.5" />
                    <T>{"Muat ulang"}</T>
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Paginasi 10 artikel per halaman */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200/80 pt-4 sm:flex-row">
        <p className="text-xs text-gray-500">
          <T>{"Halaman "}</T>
          <strong className="text-[#171717]">{currentPage}</strong>
          <T>{" dari"}</T>
          <T> </T>
          <strong className="text-[#171717]">{totalPages}</strong>
          <T>{" · Maks."}</T>
          <T> </T>
          <T>{ARTIKEL_PER_HALAMAN}</T>
          <T>{" artikel/halaman"}</T>
        </p>

        <nav
          aria-label={t("Paginasi artikel")}
          className="flex items-center gap-1.5"
        >
          <button
            type="button"
            onClick={() => setPage((nilai) => Math.max(1, nilai - 1))}
            disabled={currentPage <= 1 || isFetching}
            aria-label={t("Halaman sebelumnya")}
            className={`flex size-8 items-center justify-center rounded-xl border transition-colors ${
              currentPage <= 1 || isFetching
                ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-300"
                : "border-gray-200 bg-white text-[#171717] hover:border-[#FFD400] hover:bg-[#FEF9C3]/50"
            }`}
          >
            <ChevronLeft className="size-4" />
          </button>

          {pageNumbers.map((item, index) =>
            typeof item === "string" ? (
              <span
                key={`${item}-${index}`}
                className="select-none px-1.5 text-xs font-bold text-gray-400"
              >
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                disabled={isFetching}
                onClick={() => setPage(item)}
                aria-label={t(`Halaman ${item}`)}
                aria-current={item === currentPage ? "page" : undefined}
                className={`h-8 min-w-8 rounded-xl border px-2.5 text-xs transition-all ${
                  item === currentPage
                    ? "border-[#FFD400] bg-[#FFD400] font-black text-[#171717] shadow-2xs"
                    : "border-gray-200 bg-white font-bold text-gray-600 hover:border-[#FFD400] hover:text-[#171717]"
                }`}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => setPage((nilai) => Math.min(totalPages, nilai + 1))}
            disabled={currentPage >= totalPages || isFetching}
            aria-label={t("Halaman berikutnya")}
            className={`flex size-8 items-center justify-center rounded-xl border transition-colors ${
              currentPage >= totalPages || isFetching
                ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-300"
                : "border-gray-200 bg-white text-[#171717] hover:border-[#FFD400] hover:bg-[#FEF9C3]/50"
            }`}
          >
            <ChevronRight className="size-4" />
          </button>
        </nav>
      </div>
    </div>
  );
}

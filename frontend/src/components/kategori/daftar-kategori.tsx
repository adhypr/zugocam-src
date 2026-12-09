"use client";
import { T } from "@/i18n/text";

import Link from "next/link";
import { ArrowRight, FolderSearch, Grid2X2, RotateCw } from "lucide-react";

import type { Kategori } from "@/features/kategori/kategori.types";

import { KartuKategori } from "./kartu-kategori";

interface DaftarKategoriProps {
  readonly kategori: readonly Kategori[];
  readonly previewGambarPerKategori: Record<string, string | null>;
  readonly slugAktif: string;
  readonly totalSemuaProduk: number;
  readonly onPilihSlug: (slug: string) => void;
  readonly isLoading?: boolean;
  readonly isError?: boolean;
  readonly onRetry?: () => void;
}

function LoadingKategori() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="h-36 animate-pulse rounded-none border border-[#E5E7EB] bg-white p-4"
        >
          <div className="flex gap-3">
            <div className="size-16 shrink-0 bg-[#F4F5F7]" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-2/3 bg-[#F4F5F7]" />
              <div className="h-3 w-full bg-[#F4F5F7]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DaftarKategori({
  kategori,
  previewGambarPerKategori,
  slugAktif,
  totalSemuaProduk,
  onPilihSlug,
  isLoading = false,
  isError = false,
  onRetry,
}: DaftarKategoriProps) {
  if (isLoading) {
    return <LoadingKategori />;
  }

  if (isError) {
    return (
      <div className="rounded-none border border-red-200 bg-red-50 px-6 py-12 text-center">
        <FolderSearch size={40} className="mx-auto text-red-500" />
        <h3 className="mt-3 text-base font-black uppercase text-[#171717]">
          <T>{"Kategori Gagal Dimuat"}</T>
        </h3>
        <p className="mt-1.5 text-xs text-[#737373]">
          <T>{"Periksa koneksi backend dan coba muat ulang."}</T>
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-none bg-[#171717] px-5 py-2.5 text-xs font-black uppercase text-white transition hover:bg-[#303030]"
        >
          <RotateCw size={14} />
          <T>{"Coba Lagi"}</T>
        </button>
      </div>
    );
  }

  if (kategori.length === 0) {
    return (
      <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-12 text-center">
        <FolderSearch size={40} className="mx-auto text-[#B5BAC4]" />
        <h3 className="mt-3 text-base font-black uppercase text-[#171717]">
          <T>{"Kategori Tidak Ditemukan"}</T>
        </h3>
        <p className="mt-1 text-xs text-[#737373]">
          <T>
            {
              "Coba kata kunci pencarian lain atau lihat semua produk di katalog."
            }
          </T>
        </p>
      </div>
    );
  }

  const semuaAktif = slugAktif === "semua";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Kartu Semua Kategori */}
      <div
        role="button"
        tabIndex={0}
        aria-pressed={semuaAktif}
        onClick={() => onPilihSlug("semua")}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onPilihSlug("semua");
          }
        }}
        className={`group relative flex cursor-pointer flex-col justify-between rounded-none border border-[#171717] p-4 text-left shadow-[4px_4px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717] ${
          semuaAktif ? "bg-[#FFFDF2] ring-2 ring-[#FFD400]" : "bg-white"
        }`}
      >
        {semuaAktif && (
          <span className="absolute right-0 top-0 bg-[#FFD400] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#171717]">
            <T>{"Dipilih"}</T>
          </span>
        )}

        <div className="flex items-start gap-3.5">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-none bg-[#171717] text-[#FFD400]">
            <Grid2X2 size={26} />
          </span>

          <div className="min-w-0 flex-1 pr-6">
            <h3 className="truncate text-sm font-black uppercase tracking-wide text-[#171717]">
              <T>{"Semua Kategori"}</T>
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#737373]">
              <T>
                {
                  "Tampilkan produk unggulan dari seluruh kategori kamera & fotografi."
                }
              </T>
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
          <span
            className={`rounded-none px-2.5 py-0.5 text-[11px] font-black uppercase ${
              semuaAktif
                ? "bg-[#FFD400] text-[#171717]"
                : "bg-[#F4F5F7] text-[#171717]"
            }`}
          >
            {totalSemuaProduk}
            <T>{" Produk"}</T>
          </span>

          <Link
            href="/produk"
            onClick={(event) => event.stopPropagation()}
            className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#525252] transition hover:text-[#171717] hover:underline"
          >
            <span>
              <T>{"Katalog"}</T>
            </span>
            <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>

      {/* Daftar Kartu Kategori dari Backend */}
      {kategori.map((item) => (
        <KartuKategori
          key={item.id}
          kategori={item}
          previewImageUrl={previewGambarPerKategori[item.slug] ?? null}
          aktif={slugAktif === item.slug}
          onPilih={onPilihSlug}
        />
      ))}
    </div>
  );
}

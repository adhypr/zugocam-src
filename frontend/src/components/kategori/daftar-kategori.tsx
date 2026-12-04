import Link from "next/link";

import {
  FolderSearch,
  RotateCw,
} from "lucide-react";

import { KartuKategori } from "./kartu-kategori";

import type {
  Kategori,
} from "@/features/kategori/kategori.types";

interface DaftarKategoriProps {
  readonly kategori: readonly Kategori[];
  readonly isLoading?: boolean;
  readonly isError?: boolean;
  readonly onRetry?: () => void;
}

function LoadingKategori() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="min-h-56 animate-pulse rounded-2xl border border-[#E5E7EB] bg-white p-6"
        >
          <div className="size-14 rounded-2xl bg-[#F1F2F4]" />

          <div className="mt-12 h-5 w-2/3 rounded bg-[#F1F2F4]" />

          <div className="mt-3 h-4 w-full rounded bg-[#F1F2F4]" />

          <div className="mt-6 h-8 rounded-lg bg-[#F1F2F4]" />
        </div>
      ))}
    </div>
  );
}

export function DaftarKategori({
  kategori,
  isLoading = false,
  isError = false,
  onRetry,
}: DaftarKategoriProps) {
  if (isLoading) {
    return <LoadingKategori />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-14 text-center">
        <FolderSearch
          size={42}
          className="mx-auto text-red-500"
        />

        <h3 className="mt-4 text-lg font-bold text-[#171717]">
          Kategori gagal dimuat
        </h3>

        <p className="mt-2 text-sm text-[#737987]">
          Periksa koneksi backend dan coba kembali.
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#171717] px-5 py-3 text-sm font-bold text-white hover:bg-[#303030]"
        >
          <RotateCw size={16} />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (kategori.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E5E7EB] bg-white px-6 py-16 text-center">
        <FolderSearch
          size={48}
          className="mx-auto text-[#B5BAC4]"
        />

        <h3 className="mt-4 text-xl font-bold text-[#171717]">
          Kategori tidak ditemukan
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#737987]">
          Belum ada kategori yang sesuai dengan pencarianmu.
          Coba gunakan kata kunci lainnya.
        </p>

        <Link
          href="/kategori"
          className="mt-5 inline-flex rounded-xl bg-[#FFD400] px-5 py-3 text-sm font-bold text-[#171717] transition-colors hover:bg-[#E9BD00]"
        >
          Lihat Semua Kategori
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {kategori.map((item) => (
        <KartuKategori
          key={item.id}
          kategori={item}
        />
      ))}
    </div>
  );
}

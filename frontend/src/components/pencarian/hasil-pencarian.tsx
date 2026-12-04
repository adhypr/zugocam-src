"use client";

import Image from "next/image";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  PackageOpen,
  SearchX,
} from "lucide-react";

import { formatRupiah } from "@/lib/format-rupiah";

import type {
  PencarianResponse,
} from "@/features/pencarian/pencarian.types";

// Properti hasil pencarian.
interface HasilPencarianProps {
  readonly query: string;
  readonly response: PencarianResponse | undefined;
  readonly isLoading: boolean;
  readonly isError: boolean;
  readonly page: number;
  readonly onPageChange: (page: number) => void;
}

// Komponen hasil pencarian produk.
export function HasilPencarian({
  query,
  response,
  isLoading,
  isError,
  page,
  onPageChange,
}: HasilPencarianProps) {
  // Menampilkan skeleton ketika data sedang dimuat.
  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-5 w-52 animate-pulse rounded bg-neutral-200" />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-neutral-100 bg-white"
            >
              <div className="aspect-square animate-pulse bg-neutral-100" />

              <div className="space-y-3 p-4">
                <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-100" />
                <div className="h-4 w-full animate-pulse rounded bg-neutral-100" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Menampilkan pesan kesalahan.
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-red-50 px-6 py-14 text-center">
        <SearchX className="size-10 text-red-500" />

        <h2 className="mt-4 text-lg font-bold text-neutral-900">
          Pencarian gagal
        </h2>

        <p className="mt-2 max-w-md text-sm text-neutral-600">
          Terjadi kendala saat mengambil hasil pencarian.
          Silakan coba kembali.
        </p>
      </div>
    );
  }

  // Belum ada kata kunci.
  if (query.trim().length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
        <PackageOpen className="size-11 text-neutral-300" />

        <h2 className="mt-4 text-lg font-bold text-neutral-900">
          Mulai pencarian produk
        </h2>

        <p className="mt-2 max-w-md text-sm text-neutral-500">
          Masukkan nama kamera, lensa, merek, atau model
          produk yang ingin kamu cari.
        </p>
      </div>
    );
  }

  const produk = response?.data ?? [];
  const meta = response?.meta;

  // Tidak ada hasil yang cocok.
  if (produk.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
        <SearchX className="size-11 text-neutral-300" />

        <h2 className="mt-4 text-lg font-bold text-neutral-900">
          Produk tidak ditemukan
        </h2>

        <p className="mt-2 max-w-md text-sm text-neutral-500">
          Tidak ada produk yang cocok dengan pencarian{" "}
          <span className="font-semibold text-neutral-800">
            &quot;{query}&quot;
          </span>.
        </p>

        <p className="mt-2 text-xs text-neutral-400">
          Coba kata kunci lain atau gunakan nama merek produk.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Informasi jumlah hasil pencarian. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-neutral-950">
            Hasil pencarian
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            {meta?.totalItems ?? produk.length} produk ditemukan
            untuk{" "}
            <span className="font-semibold text-neutral-800">
              &quot;{query}&quot;
            </span>
          </p>
        </div>

        {meta && meta.totalPages > 0 && (
          <p className="text-xs text-neutral-400">
            Halaman {meta.page} dari {meta.totalPages}
          </p>
        )}
      </div>

      {/* Daftar kartu produk. */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {produk.map((item) => (
          <Link
            key={item.id}
            href={`/produk/${item.slug}`}
            className="group overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:border-yellow-400 hover:shadow-lg"
          >
            <div className="relative aspect-square overflow-hidden bg-neutral-50">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  unoptimized
                  className="object-contain p-4 transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex size-full items-center justify-center">
                  <PackageOpen className="size-10 text-neutral-300" />
                </div>
              )}

              {item.isFeatured && (
                <span className="absolute left-3 top-3 rounded-full bg-yellow-400 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-neutral-950">
                  Unggulan
                </span>
              )}

              {item.stock <= 0 && (
                <span className="absolute bottom-3 left-3 rounded-full bg-neutral-900 px-2.5 py-1 text-[10px] font-semibold text-white">
                  Stok habis
                </span>
              )}
            </div>

            <div className="space-y-2 p-4">
              <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                {item.brand || item.category.name}
              </p>

              <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-neutral-900 transition group-hover:text-yellow-700">
                {item.name}
              </h3>

              <p className="text-base font-extrabold text-neutral-950">
                {formatRupiah(Number(item.price))}
              </p>

              <p className="text-xs text-neutral-500">
                {item.stock > 0
                  ? `Stok tersedia: ${item.stock}`
                  : "Stok tidak tersedia"}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Navigasi pagination. */}
      {meta && meta.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-neutral-100 pt-6">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 transition hover:border-yellow-400 hover:bg-yellow-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="size-4" />
            Sebelumnya
          </button>

          <span className="text-sm text-neutral-500">
            {meta.page} / {meta.totalPages}
          </span>

          <button
            type="button"
            disabled={page >= meta.totalPages}
            onClick={() => onPageChange(page + 1)}
            className="flex h-10 items-center gap-2 rounded-xl border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 transition hover:border-yellow-400 hover:bg-yellow-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Berikutnya
            <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

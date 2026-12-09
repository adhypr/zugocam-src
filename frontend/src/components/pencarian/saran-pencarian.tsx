"use client";
import { T } from "@/i18n/text";

import Image from "next/image";

import { Search, TrendingUp } from "lucide-react";

import { formatRupiah } from "@/lib/format-rupiah";

import { useSaranPencarian } from "@/features/pencarian/pencarian.hooks";

// Kata kunci yang ditampilkan sebelum pengguna mengetik.
const PENCARIAN_POPULER = [
  "Kamera mirrorless",
  "Kamera DSLR",
  "Lensa kamera",
  "Kamera vlog",
  "Action camera",
];

// Properti komponen saran pencarian.
interface SaranPencarianProps {
  readonly query: string;
  readonly onSelect: (kataKunci: string) => void;
}

// Menampilkan saran produk berdasarkan input pengguna.
export function SaranPencarian({ query, onSelect }: SaranPencarianProps) {
  const kataKunci = query.trim();

  const { data, isFetching, isError } = useSaranPencarian(kataKunci);

  // Menampilkan pencarian populer saat input kosong.
  if (kataKunci.length === 0) {
    return (
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-700">
          <TrendingUp className="size-4 text-yellow-600" />
          <T>{"Pencarian populer"}</T>
        </div>

        <div className="flex flex-wrap gap-2">
          {PENCARIAN_POPULER.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSelect(item)}
              className="rounded-full border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600 transition hover:border-yellow-400 hover:bg-yellow-50 hover:text-neutral-950"
            >
              <T>{item}</T>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Memberikan petunjuk minimum karakter.
  if (kataKunci.length < 2) {
    return (
      <div className="px-4 py-3 text-sm text-neutral-500">
        <T>{"Masukkan minimal 2 karakter untuk melihat saran produk."}</T>
      </div>
    );
  }

  const daftarSaran = data?.data ?? [];

  return (
    <div className="overflow-hidden">
      <div className="border-b border-neutral-100 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          <T>{"Saran produk"}</T>
        </p>
      </div>

      {isFetching && (
        <div className="px-4 py-4 text-sm text-neutral-500">
          <T>{"Mencari produk..."}</T>
        </div>
      )}

      {isError && (
        <div className="px-4 py-4 text-sm text-red-600">
          <T>{"Saran pencarian belum dapat dimuat."}</T>
        </div>
      )}

      {!isFetching && !isError && daftarSaran.length === 0 && (
        <div className="px-4 py-4 text-sm text-neutral-500">
          <T>{"Belum ada produk yang cocok dengan kata kunci ini."}</T>
        </div>
      )}

      {!isFetching && !isError && daftarSaran.length > 0 && (
        <div className="divide-y divide-neutral-100">
          {daftarSaran.map((produk) => (
            <button
              key={produk.id}
              type="button"
              onClick={() => onSelect(produk.name)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-yellow-50"
            >
              <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100">
                {produk.imageUrl ? (
                  <Image
                    src={produk.imageUrl}
                    alt={produk.name}
                    fill
                    sizes="48px"
                    unoptimized
                    className="object-contain p-1"
                  />
                ) : (
                  <Search className="size-5 text-neutral-400" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900">
                  {produk.name}
                </p>

                <p className="mt-1 truncate text-xs text-neutral-500">
                  {produk.brand || produk.category.name}
                </p>
              </div>

              <p className="shrink-0 text-xs font-semibold text-neutral-700">
                {formatRupiah(Number(produk.price))}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

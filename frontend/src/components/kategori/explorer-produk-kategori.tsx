"use client";
import { T } from "@/i18n/text";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, PackageSearch, RotateCw } from "lucide-react";

import { KartuProduk } from "@/components/produk/kartu-produk";
import { useDaftarProduk } from "@/features/produk/produk.hooks";
import type { UrutanProduk } from "@/features/produk/produk.types";

interface ExplorerProdukKategoriProps {
  readonly slugAktif: string;
  readonly namaKategoriAktif: string;
  readonly onResetKeSemua: () => void;
}

export function ExplorerProdukKategori({
  slugAktif,
  namaKategoriAktif,
  onResetKeSemua,
}: ExplorerProdukKategoriProps) {
  const [urutan, setUrutan] = useState<UrutanProduk>("newest");

  const { data, isLoading, isError, refetch } = useDaftarProduk({
    ...(slugAktif !== "semua" ? { kategori: slugAktif } : {}),
    limit: 8,
    page: 1,
    sort: urutan,
  });

  const produkList = data?.data ?? [];
  const totalProduk = data?.meta?.totalItems ?? produkList.length;

  const hrefKatalog =
    slugAktif === "semua"
      ? "/produk"
      : `/produk?kategori=${encodeURIComponent(slugAktif)}`;

  return (
    <section className="space-y-4">
      {/* Header Explorer */}
      <div className="flex flex-col gap-3 rounded-none border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-base font-black uppercase tracking-wide text-[#171717]">
              <T>
                {slugAktif === "semua"
                  ? "Semua Produk Pilihan"
                  : `Produk Kategori: ${namaKategoriAktif}`}
              </T>
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#737373]">
            <T>
              {isLoading
                ? "Memuat daftar produk..."
                : `Menampilkan ${produkList.length} dari ${totalProduk} produk`}
            </T>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 text-xs">
            <label
              htmlFor="urutkan-explorer-kategori"
              className="font-semibold text-[#525252]"
            >
              <T>{"Urutkan:"}</T>
            </label>
            <select
              id="urutkan-explorer-kategori"
              value={urutan}
              onChange={(event) =>
                setUrutan(event.target.value as UrutanProduk)
              }
              className="h-9 rounded-none border border-[#D4D4D4] bg-white px-2.5 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
            >
              <option value="newest">
                <T>{"Terbaru"}</T>
              </option>
              <option value="price_asc">
                <T>{"Harga: Termurah"}</T>
              </option>
              <option value="price_desc">
                <T>{"Harga: Termahal"}</T>
              </option>
              <option value="name_asc">
                <T>{"Nama: A - Z"}</T>
              </option>
            </select>
          </div>

          <Link
            href={hrefKatalog}
            className="inline-flex h-9 items-center gap-1.5 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
          >
            <span>
              <T>{"Lihat di Katalog"}</T>
            </span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {/* Grid Produk */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-none border border-[#E5E7EB] bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-none border border-red-200 bg-red-50 px-6 py-12 text-center">
          <PackageSearch size={36} className="mx-auto text-red-500" />
          <p className="mt-3 text-sm font-black uppercase text-[#171717]">
            <T>{"Gagal memuat produk kategori"}</T>
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-none bg-[#171717] px-4 py-2 text-xs font-bold uppercase text-white"
          >
            <RotateCw className="size-3.5" />
            <T>{"Coba Lagi"}</T>
          </button>
        </div>
      ) : produkList.length === 0 ? (
        <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-12 text-center">
          <PackageSearch size={38} className="mx-auto text-[#B5BAC4]" />
          <h3 className="mt-3 text-sm font-black uppercase text-[#171717]">
            <T>{"Belum Ada Produk di Kategori Ini"}</T>
          </h3>
          <p className="mt-1 text-xs text-[#737373]">
            <T>
              {"Pilih kategori lain atau lihat seluruh koleksi produk ZUGOCAM."}
            </T>
          </p>
          <button
            type="button"
            onClick={onResetKeSemua}
            className="mt-4 rounded-none bg-[#FFD400] px-4 py-2 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00]"
          >
            <T>{"Tampilkan Semua Kategori"}</T>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {produkList.map((produk) => (
            <KartuProduk key={produk.id} produk={produk} />
          ))}
        </div>
      )}
    </section>
  );
}

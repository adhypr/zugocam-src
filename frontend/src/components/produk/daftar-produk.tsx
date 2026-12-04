"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  Search,
  SlidersHorizontal,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from "lucide-react";

import { GridProduk } from "./grid-produk";

import { useDaftarProduk } from "@/features/produk/produk.hooks";

import { useDaftarKategori } from "@/features/kategori/kategori.hooks";

import type {
  UrutanProduk,
} from "@/features/produk/produk.types";

export function DaftarProduk() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const queryUrl = searchParams.get("q") ?? "";
  const kategoriUrl = searchParams.get("kategori") ?? "";

  const [keyword, setKeyword] = useState(queryUrl);
  const [sort, setSort] = useState<UrutanProduk>("newest");

  const page = Math.max(
    1,
    Number(searchParams.get("page") ?? 1) || 1,
  );

  useEffect(() => {
    setKeyword(queryUrl);
  }, [queryUrl]);

  const kategoriQuery = useDaftarKategori({
    limit: 100,
    sort: "name_asc",
  });

  const produkQuery = useDaftarProduk({
    ...(queryUrl ? { q: queryUrl } : {}),
    ...(kategoriUrl ? { kategori: kategoriUrl } : {}),
    page,
    limit: 12,
    sort,
  });

  const produk = produkQuery.data?.data ?? [];
  const meta = produkQuery.data?.meta;

  function terapkanFilter(
    nextPage = 1,
    nextSort = sort,
  ) {
    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("q", keyword.trim());
    }

    if (kategoriUrl) {
      params.set("kategori", kategoriUrl);
    }

    params.set("page", String(nextPage));

    router.push(`/produk?${params.toString()}`);

    setSort(nextSort);
  }

  function handleReset() {
    setKeyword("");
    setSort("newest");

    router.push("/produk");
  }

  // Menentukan tampilan berdasarkan kondisi pengambilan produk.
  const kontenProduk = (() => {
    if (produkQuery.isLoading) {
      return (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-2xl border border-[#E5E7EB] bg-[#F4F5F7]"
            />
          ))}
        </div>
      );
    }

    if (produkQuery.isError) {
      return (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-12 text-center">
          <PackageSearch
            size={42}
            className="mx-auto text-red-500"
          />

          <h3 className="mt-4 font-bold text-[#171717]">
            Produk gagal dimuat
          </h3>

          <button
            type="button"
            onClick={() => void produkQuery.refetch()}
            className="mt-4 rounded-xl bg-[#171717] px-5 py-3 text-sm font-bold text-white"
          >
            Coba Lagi
          </button>
        </div>
      );
    }

    if (produk.length === 0) {
      return (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white px-6 py-16 text-center">
          <PackageSearch
            size={48}
            className="mx-auto text-[#B5BAC4]"
          />

          <h3 className="mt-4 text-xl font-bold text-[#171717]">
            Produk tidak ditemukan
          </h3>

          <p className="mt-2 text-sm text-[#737987]">
            Coba kata kunci atau kategori lainnya.
          </p>
        </div>
      );
    }

    return (
      <>
        <GridProduk produk={produk} />

        {meta && meta.totalPages > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={!meta.hasPreviousPage}
              onClick={() => terapkanFilter(page - 1)}
              className="flex size-11 items-center justify-center rounded-xl border border-[#E5E7EB] disabled:opacity-40"
            >
              <ChevronLeft size={19} />
            </button>

            <span className="text-sm font-bold text-[#171717]">
              Halaman {meta.currentPage} dari {meta.totalPages}
            </span>

            <button
              type="button"
              disabled={!meta.hasNextPage}
              onClick={() => terapkanFilter(page + 1)}
              className="flex size-11 items-center justify-center rounded-xl border border-[#E5E7EB] disabled:opacity-40"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        )}
      </>
    );
  })();

  return (
    <div className="container-zugocam py-12 md:py-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#B18E00]">
            ZUGOCAM Collection
          </p>

          <h2 className="mt-2 text-3xl font-black tracking-tight text-[#171717]">
            Temukan Produk Pilihan
          </h2>

          <p className="mt-2 text-sm text-[#737987]">
            Koleksi kamera dan perlengkapan fotografi.
          </p>
        </div>

        <Link
          href="/kategori"
          className="text-sm font-bold text-[#927500] hover:underline"
        >
          Jelajahi Kategori →
        </Link>
      </div>

      <div className="mb-7 grid gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 md:grid-cols-[minmax(0,1fr)_220px_220px_auto]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            terapkanFilter();
          }}
          className="flex min-h-12 min-w-0 items-center gap-3 rounded-xl border border-[#E5E7EB] px-4 focus-within:border-[#D6AC00]"
          role="search"
        >
          <Search
            size={19}
            className="shrink-0 text-[#858B96]"
          />

          <input
            value={keyword}
            onChange={(event) =>
              setKeyword(event.target.value)
            }
            placeholder="Cari kamera, lensa, merek..."
            className="w-full min-w-0 bg-transparent text-sm outline-none"
          />
        </form>

        <label className="flex min-h-12 items-center gap-2 rounded-xl border border-[#E5E7EB] px-3">
          <span className="sr-only">
            Filter kategori
          </span>

          <select
            value={kategoriUrl}
            onChange={(event) => {
              const params = new URLSearchParams(
                searchParams.toString(),
              );

              if (event.target.value) {
                params.set("kategori", event.target.value);
              } else {
                params.delete("kategori");
              }

              params.set("page", "1");

              router.push(`/produk?${params.toString()}`);
            }}
            className="w-full bg-transparent text-sm outline-none"
          >
            <option value="">Semua Kategori</option>

            {(kategoriQuery.data?.data ?? []).map(
              (item) => (
                <option
                  key={item.id}
                  value={item.slug}
                >
                  {item.name}
                </option>
              ),
            )}
          </select>
        </label>

        <label className="flex min-h-12 items-center gap-2 rounded-xl border border-[#E5E7EB] px-3">
          <SlidersHorizontal
            size={17}
            className="shrink-0 text-[#858B96]"
          />

          <span className="sr-only">
            Urutkan produk
          </span>

          <select
            value={sort}
            onChange={(event) => {
              const value = event.target.value as UrutanProduk;

              setSort(value);
              terapkanFilter(1, value);
            }}
            className="w-full bg-transparent text-sm outline-none"
          >
            <option value="newest">Terbaru</option>
            <option value="price_asc">Harga Terendah</option>
            <option value="price_desc">Harga Tertinggi</option>
            <option value="name_asc">Nama A–Z</option>
          </select>
        </label>

        <button
          type="button"
          onClick={handleReset}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-sm font-bold text-white hover:bg-[#303030]"
        >
          <RotateCw size={16} />
          Reset
        </button>
      </div>

      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="text-sm text-[#737987]">
          {produkQuery.isLoading
            ? "Memuat produk..."
            : `Menampilkan ${produk.length} dari ${meta?.totalItems ?? 0} produk`}
        </p>

        {(queryUrl || kategoriUrl) && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-bold text-[#927500] hover:underline"
          >
            Hapus filter
          </button>
        )}
      </div>

      {kontenProduk}
    </div>
  );
}

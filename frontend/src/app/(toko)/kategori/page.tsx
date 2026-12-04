"use client";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Grid2X2,
} from "lucide-react";

import { FilterKategori } from "@/components/kategori/filter-kategori";
import { DaftarKategori } from "@/components/kategori/daftar-kategori";

import { useDaftarKategori } from "@/features/kategori/kategori.hooks";

export default function KategoriPage() {
  const [kataKunci, setKataKunci] = useState("");
  const [pencarian, setPencarian] = useState("");

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useDaftarKategori({
    q: pencarian,
    page: 1,
    limit: 100,
    sort: "name_asc",
  });

  const kategori = data?.data ?? [];
  const totalKategori = data?.meta.totalItems ?? 0;

  function handleSearch() {
    setPencarian(kataKunci.trim());
  }

  return (
    <>
      {/* HERO HEADER */}

      <section className="border-b border-[#E5E7EB] bg-[#F4F5F7]">
        <div className="container-zugocam py-14 md:py-16">
          <div className="flex items-center gap-2 text-sm text-[#858B96]">
            <Link
              href="/"
              className="transition-colors hover:text-[#171717]"
            >
              Beranda
            </Link>

            <span>/</span>

            <span className="font-semibold text-[#171717]">
              Kategori
            </span>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-[#B18E00]">
                Explore Collections
              </span>

              <h1 className="mt-2 text-5xl font-black tracking-tight text-[#171717] md:text-6xl">
                Kategori{" "}
                <span className="text-[#D6AC00]">
                  Produk.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#737987] md:text-base">
                Temukan kamera, lensa, drone, dan berbagai
                perlengkapan fotografi berdasarkan kategori
                pilihan ZUGOCAM.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#FFD400] text-[#171717]">
                <Camera size={23} />
              </span>

              <div>
                <p className="text-2xl font-black text-[#171717]">
                  {isLoading ? "—" : totalKategori}
                </p>

                <p className="text-xs text-[#737987]">
                  Total Kategori
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY CONTENT */}

      <section className="container-zugocam py-12 md:py-16">
        <div className="mb-9">
          <div className="flex items-center gap-3">
            <span className="h-9 w-1.5 rounded-full bg-[#FFD400]" />

            <div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#B18E00]">
                ZUGOCAM Collections
              </p>

              <h2 className="mt-1 text-2xl font-black text-[#171717] md:text-3xl">
                Semua Kategori
              </h2>
            </div>
          </div>
        </div>

        <FilterKategori
          value={kataKunci}
          onChange={setKataKunci}
          onSearch={handleSearch}
          totalKategori={totalKategori}
        />

        <div className="mb-6 mt-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-[#737987]">
            <Grid2X2 size={17} />

            <span>
              {isLoading
                ? "Memuat kategori..."
                : `Menampilkan ${kategori.length} dari ${totalKategori} kategori`}
            </span>
          </div>

          {pencarian && (
            <button
              type="button"
              onClick={() => {
                setKataKunci("");
                setPencarian("");
              }}
              className="text-xs font-bold text-[#927500] hover:underline"
            >
              Hapus Filter
            </button>
          )}
        </div>

        <DaftarKategori
          kategori={kategori}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => void refetch()}
        />
      </section>

      {/* BOTTOM INFORMATION */}

      <section className="container-zugocam pb-16">
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E5E7EB] bg-[#F4F5F7] p-6 sm:flex-row sm:items-center md:p-8">
          <div>
            <h2 className="text-xl font-black text-[#171717]">
              Sudah menemukan kategori pilihanmu?
            </h2>

            <p className="mt-2 text-sm text-[#737987]">
              Jelajahi koleksi produk fotografi ZUGOCAM.
            </p>
          </div>

          <Link
            href="/produk"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#171717] px-6 text-sm font-bold text-white transition-colors hover:bg-[#303030]"
          >
            Jelajahi Produk
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#737987] transition-colors hover:text-[#171717]"
          >
            <ArrowLeft size={17} />
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </>
  );
}

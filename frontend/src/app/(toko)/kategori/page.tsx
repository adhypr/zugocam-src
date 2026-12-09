"use client";
import { T } from "@/i18n/text";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ChevronRight, Home, Layers, Package } from "lucide-react";

import { AsistenPencarianEza } from "@/components/ai-chat/asisten-pencarian-eza";
import { KoleksiBrand } from "@/components/beranda/koleksi-brand";
import { TerakhirDilihat } from "@/components/beranda/terakhir-dilihat";
import { DaftarKategori } from "@/components/kategori/daftar-kategori";
import { ExplorerProdukKategori } from "@/components/kategori/explorer-produk-kategori";
import { FilterKategori } from "@/components/kategori/filter-kategori";
import { useDaftarKategori } from "@/features/kategori/kategori.hooks";
import { useDaftarProduk } from "@/features/produk/produk.hooks";

export default function KategoriPage() {
  const [kataKunci, setKataKunci] = useState("");
  const [pencarian, setPencarian] = useState("");
  const [slugAktif, setSlugAktif] = useState("semua");

  const { data, isLoading, isError, refetch } = useDaftarKategori({
    q: pencarian,
    page: 1,
    limit: 100,
    sort: "name_asc",
  });

  const produkSampelQuery = useDaftarProduk({
    limit: 50,
    page: 1,
    sort: "newest",
  });

  const kategori = useMemo(() => data?.data ?? [], [data?.data]);
  const totalKategori = data?.meta.totalItems ?? kategori.length;

  const { previewGambarPerKategori, totalSemuaProduk } = useMemo(() => {
    const mapGambar: Record<string, string | null> = {};
    const daftarProduk = produkSampelQuery.data?.data ?? [];

    for (const item of daftarProduk) {
      const katSlug = item.category.slug;
      if (!mapGambar[katSlug] && item.imageUrl) {
        mapGambar[katSlug] = item.imageUrl;
      }
    }

    const totalDariKategori = kategori.reduce(
      (acc, item) => acc + Number(item.productsCount),
      0,
    );
    const totalProdukMeta =
      produkSampelQuery.data?.meta?.totalItems ?? totalDariKategori;

    return {
      previewGambarPerKategori: mapGambar,
      totalSemuaProduk: Math.max(totalDariKategori, totalProdukMeta),
    };
  }, [kategori, produkSampelQuery.data]);

  const namaKategoriAktif =
    kategori.find((item) => item.slug === slugAktif)?.name ?? "Semua Kategori";

  function handleSearch() {
    setPencarian(kataKunci.trim());
  }

  return (
    <div className="bg-[#F7F8FA] pb-14">
      {/* Header Band Putih */}
      <div className="border-b border-[#E5E7EB] bg-white py-6">
        <div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#737373]"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-medium hover:text-[#171717]"
            >
              <Home className="size-3.5" />
              <span>
                <T>{"Beranda"}</T>
              </span>
            </Link>
            <ChevronRight className="size-3.5 text-[#A3A3A3]" />
            <span className="font-bold text-[#171717]">
              <T>{"Kategori"}</T>
            </span>
          </nav>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-8 w-1.5 bg-[#FFD400]" />
                <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717] sm:text-3xl">
                  <T>{"Kategori Produk"}</T>
                </h1>
              </div>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#525252] sm:text-sm">
                <T>
                  {
                    "Pilih kategori untuk melihat produknya secara langsung di halaman ini, atau buka katalog lengkap untuk filter brand, harga, dan spesifikasi."
                  }
                </T>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 rounded-none border border-[#D4D4D4] bg-white px-4 py-3">
                <span className="flex size-10 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
                  <Layers className="size-5" />
                </span>
                <div>
                  <p className="text-lg font-black leading-none text-[#171717]">
                    {isLoading ? "—" : totalKategori}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#737373]">
                    <T>{"Total Kategori"}</T>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-none border border-[#D4D4D4] bg-white px-4 py-3">
                <span className="flex size-10 items-center justify-center rounded-none bg-[#171717] text-[#FFD400]">
                  <Package className="size-5" />
                </span>
                <div>
                  <p className="text-lg font-black leading-none text-[#171717]">
                    {isLoading ? "—" : totalSemuaProduk}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[#737373]">
                    <T>{"Total Produk"}</T>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Konten Utama: Directory + Live Explorer */}
      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 sm:px-6 lg:px-8">
        <section className="space-y-4">
          <FilterKategori
            value={kataKunci}
            onChange={setKataKunci}
            onSearch={handleSearch}
            totalKategori={totalKategori}
          />

          {pencarian && (
            <div className="flex items-center justify-between border border-[#E5E7EB] bg-white px-4 py-2 text-xs">
              <span className="text-[#525252]">
                <T>{"Menampilkan hasil pencarian untuk"}</T>
                <T> </T>
                <strong className="text-[#171717]">
                  &ldquo;{pencarian}&rdquo;
                </strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setKataKunci("");
                  setPencarian("");
                }}
                className="font-bold text-[#171717] underline"
              >
                <T>{"Reset Pencarian"}</T>
              </button>
            </div>
          )}

          <DaftarKategori
            kategori={kategori}
            previewGambarPerKategori={previewGambarPerKategori}
            slugAktif={slugAktif}
            totalSemuaProduk={totalSemuaProduk}
            onPilihSlug={(slug) => setSlugAktif(slug)}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => void refetch()}
          />
        </section>

        {/* Live Product Explorer (Opsi C + A) */}
        <ExplorerProdukKategori
          slugAktif={slugAktif}
          namaKategoriAktif={namaKategoriAktif}
          onResetKeSemua={() => setSlugAktif("semua")}
        />
      </div>

      {/* Koleksi Brand Resmi (Reuse Komponen Beranda) */}
      <KoleksiBrand />

      {/* Banner Bantuan Gear & Promo */}
      <div className="mx-auto mt-8 max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <section className="rounded-none border border-[#171717] bg-[#171717] p-6 text-white">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="border-l-4 border-[#FFD400] pl-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-[#FFD400]">
                <T>{"Butuh Rekomendasi Gear?"}</T>
              </p>
              <h2 className="mt-1 text-lg font-black uppercase tracking-wide sm:text-xl">
                <T>{"Bingung Memilih Kamera atau Lensa yang Pas?"}</T>
              </h2>
              <p className="mt-1 text-xs text-gray-300">
                <T>
                  {
                    "Konsultasikan kebutuhan fotografi atau videografi Anda dengan Asisten AI Eza, atau cek promo terbaru ZUGOCAM."
                  }
                </T>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <AsistenPencarianEza />
              <Link
                href="/promo"
                className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#FFD400] bg-transparent px-4 text-xs font-black uppercase tracking-wide text-[#FFD400] transition hover:bg-[#FFD400] hover:text-[#171717]"
              >
                <span>
                  <T>{"Lihat Promo"}</T>
                </span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Terakhir Dilihat */}
        <TerakhirDilihat />
      </div>
    </div>
  );
}

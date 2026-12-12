"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  ChevronDown,
  PackageSearch,
  RotateCw,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { KartuProduk } from "@/components/produk/kartu-produk";
import { useDaftarKategori } from "@/features/kategori/kategori.hooks";
import { useDaftarProduk } from "@/features/produk/produk.hooks";
import type { UrutanProduk } from "@/features/produk/produk.types";

type TabEtalase = "terbaru" | "unggulan" | "hemat" | "terbatas";

interface TabItem {
  readonly key: TabEtalase;
  readonly label: string;
}

const daftarTab: readonly TabItem[] = [
  { key: "terbaru", label: "Terbaru" },
  { key: "unggulan", label: "Pilihan Unggulan" },
  { key: "hemat", label: "Harga Hemat" },
  { key: "terbatas", label: "Stok Terbatas" },
];

const daftarBrandPilihan = [
  "Sony",
  "Canon",
  "Fujifilm",
  "Nikon",
  "DJI",
  "Sigma",
] as const;

const pilihanRentangHarga = [
  { key: "semua", label: "Semua Harga", min: undefined, max: undefined },
  { key: "dibawah_5jt", label: "< Rp5 Juta", min: undefined, max: 5_000_000 },
  {
    key: "5jt_15jt",
    label: "Rp5 Juta – Rp15 Juta",
    min: 5_000_000,
    max: 15_000_000,
  },
  { key: "diatas_15jt", label: "> Rp15 Juta", min: 15_000_000, max: undefined },
] as const;

type RentangHargaKey = (typeof pilihanRentangHarga)[number]["key"];

export function EtalaseKoleksi() {
  const { t } = useBahasa();

  const [tabAktif, setTabAktif] = useState<TabEtalase>("terbaru");
  const [kategoriSlug, setKategoriSlug] = useState("");
  const [brandAktif, setBrandAktif] = useState("");
  const [rentangHargaKey, setRentangHargaKey] =
    useState<RentangHargaKey>("semua");
  const [sortManual, setSortManual] = useState<UrutanProduk | "auto">("auto");

  const kategoriQuery = useDaftarKategori({
    limit: 50,
    sort: "name_asc",
  });

  const rentangTerpilih =
    pilihanRentangHarga.find((item) => item.key === rentangHargaKey) ??
    pilihanRentangHarga[0];

  const sortEfektif: UrutanProduk =
    sortManual !== "auto"
      ? sortManual
      : tabAktif === "hemat"
        ? "price_asc"
        : "newest";

  const produkQuery = useDaftarProduk({
    ...(kategoriSlug ? { kategori: kategoriSlug } : {}),
    ...(brandAktif ? { brand: brandAktif } : {}),
    ...(rentangTerpilih.min !== undefined
      ? { minPrice: rentangTerpilih.min }
      : {}),
    ...(rentangTerpilih.max !== undefined
      ? { maxPrice: rentangTerpilih.max }
      : {}),
    limit: 15,
    page: 1,
    sort: sortEfektif,
  });

  const daftarKategori = kategoriQuery.data?.data ?? [];
  const produkMentah = produkQuery.data?.data ?? [];

  const produkTersaring = (() => {
    if (tabAktif === "unggulan") {
      const unggulan = produkMentah.filter((item) => item.isFeatured);
      return (unggulan.length > 0 ? unggulan : produkMentah).slice(0, 10);
    }

    if (tabAktif === "terbatas") {
      const terbatas = produkMentah.filter(
        (item) => item.stock > 0 && item.stock <= 5,
      );
      return (terbatas.length > 0 ? terbatas : produkMentah).slice(0, 10);
    }

    return produkMentah.slice(0, 10);
  })();

  const jumlahFilterAktif =
    (kategoriSlug ? 1 : 0) +
    (brandAktif ? 1 : 0) +
    (rentangHargaKey !== "semua" ? 1 : 0);

  const labelKategoriAktif =
    daftarKategori.find((item) => item.slug === kategoriSlug)?.name ??
    kategoriSlug;

  function hapusSemuaFilter() {
    setKategoriSlug("");
    setBrandAktif("");
    setRentangHargaKey("semua");
    setSortManual("auto");
  }

  return (
    <section className="container-zugocam mt-9">
      {/* Header + Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 rounded-none bg-[#FFD400]" />
            <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
              <T>{"Koleksi Terbaru"}</T>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={t("Filter tab koleksi")}
            className="flex flex-wrap items-center gap-1.5"
          >
            {daftarTab.map((tab) => {
              const aktif = tabAktif === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={aktif}
                  onClick={() => setTabAktif(tab.key)}
                  className={`min-h-10 rounded-none px-3 py-1.5 text-xs font-extrabold transition-colors ${
                    aktif
                      ? "bg-[#FFD400] text-[#171717]"
                      : "border border-[#E5E7EB] bg-white text-[#525866] hover:border-[#FFD400] hover:text-[#171717]"
                  }`}
                >
                  <T>{tab.label}</T>
                </button>
              );
            })}
          </div>
        </div>

        <Link
          href="/produk"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] transition-colors hover:text-[#9A7D00]"
        >
          <span>
            <T>{"Lihat Semua Produk"}</T>
          </span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Bar Filter & Urutan Langsung (Kategori, Brand, Harga) */}
      <div className="mt-4 space-y-2.5 rounded-none border border-[#E5E7EB] bg-white px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="grid w-full grid-cols-2 items-center gap-2 sm:flex sm:w-auto sm:flex-wrap">
            <span className="col-span-2 inline-flex min-h-10 items-center gap-1.5 sm:min-h-8 rounded-none bg-[#171717] px-3 text-[11px] font-black uppercase tracking-wide text-white">
              <SlidersHorizontal size={13} className="text-[#FFD400]" />
              <span>
                <T>{"Filter Produk"}</T>
                {jumlahFilterAktif > 0 ? ` (${jumlahFilterAktif})` : ""}
              </span>
            </span>

            {/* Urutkan */}
            <div className="relative flex items-center">
              <label htmlFor="beranda-sort" className="sr-only">
                <T>{"Urutkan produk"}</T>
              </label>
              <select
                id="beranda-sort"
                value={sortEfektif}
                onChange={(event) =>
                  setSortManual(event.target.value as UrutanProduk)
                }
                className="h-11 w-full min-w-0 cursor-pointer appearance-none sm:h-8 sm:w-auto rounded-none border border-[#E5E7EB] bg-[#FAFAFB] pl-2.5 pr-7 text-[11px] font-bold text-[#171717] focus:border-[#FFD400] focus:outline-none"
              >
                <option value="newest">
                  <T>{"Urutkan: Terbaru"}</T>
                </option>
                <option value="price_asc">
                  <T>{"Harga Terendah"}</T>
                </option>
                <option value="price_desc">
                  <T>{"Harga Tertinggi"}</T>
                </option>
                <option value="name_asc">
                  <T>{"Nama A – Z"}</T>
                </option>
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2 text-[#737987]"
              />
            </div>

            {/* Filter Kategori */}
            <div className="relative flex items-center">
              <label htmlFor="filter-kategori-beranda" className="sr-only">
                <T>{"Filter kategori"}</T>
              </label>
              <select
                id="filter-kategori-beranda"
                value={kategoriSlug}
                onChange={(event) => setKategoriSlug(event.target.value)}
                className="h-11 w-full min-w-0 cursor-pointer appearance-none sm:h-8 sm:w-auto rounded-none border border-[#E5E7EB] bg-[#FAFAFB] pl-2.5 pr-7 text-[11px] font-bold text-[#171717] focus:border-[#FFD400] focus:outline-none"
              >
                <option value="">
                  <T>{"Kategori: Semua"}</T>
                </option>
                {daftarKategori.map((kat) => (
                  <option key={kat.id} value={kat.slug}>
                    {kat.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2 text-[#737987]"
              />
            </div>

            {/* Filter Brand */}
            <div className="relative flex items-center">
              <label htmlFor="filter-brand-beranda" className="sr-only">
                <T>{"Filter brand"}</T>
              </label>
              <select
                id="filter-brand-beranda"
                value={brandAktif}
                onChange={(event) => setBrandAktif(event.target.value)}
                className="h-11 w-full min-w-0 cursor-pointer appearance-none sm:h-8 sm:w-auto rounded-none border border-[#E5E7EB] bg-[#FAFAFB] pl-2.5 pr-7 text-[11px] font-bold text-[#171717] focus:border-[#FFD400] focus:outline-none"
              >
                <option value="">
                  <T>{"Brand: Semua"}</T>
                </option>
                {daftarBrandPilihan.map((brand) => (
                  <option key={brand} value={brand}>
                    <T>{brand}</T>
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2 text-[#737987]"
              />
            </div>

            {/* Filter Harga */}
            <div className="relative flex items-center">
              <label htmlFor="filter-harga-beranda" className="sr-only">
                <T>{"Filter rentang harga"}</T>
              </label>
              <select
                id="filter-harga-beranda"
                value={rentangHargaKey}
                onChange={(event) =>
                  setRentangHargaKey(event.target.value as RentangHargaKey)
                }
                className="h-11 w-full min-w-0 cursor-pointer appearance-none sm:h-8 sm:w-auto rounded-none border border-[#E5E7EB] bg-[#FAFAFB] pl-2.5 pr-7 text-[11px] font-bold text-[#171717] focus:border-[#FFD400] focus:outline-none"
              >
                {pilihanRentangHarga.map((item) => (
                  <option key={item.key} value={item.key}>
                    <T>{item.key === "semua" ? "Harga: Semua" : item.label}</T>
                  </option>
                ))}
              </select>
              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-2 text-[#737987]"
              />
            </div>
          </div>

          {(jumlahFilterAktif > 0 || sortManual !== "auto") && (
            <button
              type="button"
              onClick={hapusSemuaFilter}
              className="text-[11px] font-bold text-[#737987] underline-offset-2 hover:text-[#171717] hover:underline"
            >
              <T>{"Hapus Semua"}</T>
            </button>
          )}
        </div>

        {/* Chip Filter Aktif */}
        {jumlahFilterAktif > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#F1F3F5] pt-2">
            {kategoriSlug && (
              <button
                type="button"
                onClick={() => setKategoriSlug("")}
                className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
              >
                <span>
                  <T>{"Kategori: "}</T>
                  {labelKategoriAktif}
                </span>
                <X size={11} />
              </button>
            )}

            {brandAktif && (
              <button
                type="button"
                onClick={() => setBrandAktif("")}
                className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
              >
                <span>
                  <T>{"Brand: "}</T>
                  {brandAktif}
                </span>
                <X size={11} />
              </button>
            )}

            {rentangHargaKey !== "semua" && (
              <button
                type="button"
                onClick={() => setRentangHargaKey("semua")}
                className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
              >
                <span>
                  <T>{"Harga: "}</T>
                  <T>{rentangTerpilih.label}</T>
                </span>
                <X size={11} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Grid Produk 5 Kolom */}
      <div className="mt-4">
        {produkQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-none border border-[#E5E7EB] bg-[#F4F5F7]"
              />
            ))}
          </div>
        ) : produkQuery.isError ? (
          <div className="rounded-none border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm font-bold text-[#171717]">
              <T>{"Gagal memuat koleksi produk dari server."}</T>
            </p>
            <button
              type="button"
              onClick={() => void produkQuery.refetch()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-none bg-[#171717] px-4 py-2 text-xs font-bold text-white"
            >
              <RotateCw size={14} />
              <span>
                <T>{"Coba Lagi"}</T>
              </span>
            </button>
          </div>
        ) : produkTersaring.length === 0 ? (
          <div className="rounded-none border border-[#E5E7EB] bg-white p-10 text-center">
            <PackageSearch size={36} className="mx-auto text-[#9CA3AF]" />
            <p className="mt-3 text-sm font-bold text-[#171717]">
              <T>{"Belum ada produk yang sesuai filter"}</T>
            </p>
            <p className="mt-1 text-xs text-[#737987]">
              <T>
                {"Coba ubah tab atau reset filter untuk melihat produk lain."}
              </T>
            </p>
            {jumlahFilterAktif > 0 && (
              <button
                type="button"
                onClick={hapusSemuaFilter}
                className="mt-4 rounded-none bg-[#FFD400] px-4 py-2 text-xs font-black text-[#171717]"
              >
                <T>{"Reset Filter"}</T>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-5">
            {produkTersaring.map((produk) => (
              <KartuProduk key={produk.id} produk={produk} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

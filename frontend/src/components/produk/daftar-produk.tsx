"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  LayoutGrid,
  List,
  PackageSearch,
  RotateCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { BannerPromoTiga } from "@/components/beranda/banner-promo-tiga";
import { JelajahiKategori } from "@/components/beranda/jelajahi-kategori";
import { TerakhirDilihat } from "@/components/beranda/terakhir-dilihat";
import { useDaftarKategori } from "@/features/kategori/kategori.hooks";
import { useDaftarProduk } from "@/features/produk/produk.hooks";
import type { UrutanProduk } from "@/features/produk/produk.types";
import { formatRupiah } from "@/lib/format-rupiah";
import { formatJudulDariSlug } from "@/lib/seo-server";

import { GridProduk } from "./grid-produk";
import { SidebarFilterProduk, type FilterStok } from "./sidebar-filter-produk";

function parseHargaParam(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : undefined;
}

function formatLabelHarga(minPrice?: number, maxPrice?: number): string {
  if (minPrice !== undefined && maxPrice !== undefined) {
    return `${formatRupiah(minPrice)} – ${formatRupiah(maxPrice)}`;
  }
  if (minPrice !== undefined) {
    return `>= ${formatRupiah(minPrice)}`;
  }
  if (maxPrice !== undefined) {
    return `<= ${formatRupiah(maxPrice)}`;
  }
  return "";
}

function buatNomorHalaman(
  currentPage: number,
  totalPages: number,
): Array<number | "..."> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const hasil: Array<number | "..."> = [1];

  if (currentPage > 3) {
    hasil.push("...");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let p = start; p <= end; p += 1) {
    hasil.push(p);
  }

  if (currentPage < totalPages - 2) {
    hasil.push("...");
  }

  hasil.push(totalPages);
  return hasil;
}

export function DaftarProduk() {
  const { t } = useBahasa();

  const router = useRouter();
  const searchParams = useSearchParams();

  const queryUrl = searchParams.get("q") ?? "";
  const kategoriUrl = searchParams.get("kategori") ?? "";
  const brandUrl = searchParams.get("brand") ?? "";
  const minPriceUrl = parseHargaParam(searchParams.get("minPrice"));
  const maxPriceUrl = parseHargaParam(searchParams.get("maxPrice"));
  const sortParam = searchParams.get("sort");
  const sortUrl: UrutanProduk =
    sortParam === "price_asc" ||
    sortParam === "price_desc" ||
    sortParam === "name_asc"
      ? sortParam
      : "newest";

  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);

  const [keyword, setKeyword] = useState(queryUrl);
  const [stokFilter, setStokFilter] = useState<FilterStok>("semua");
  const [tampilan, setTampilan] = useState<"grid" | "list">("grid");
  const [sidebarTerbuka, setSidebarTerbuka] = useState(false);
  useEffect(() => {
    setSidebarTerbuka(window.matchMedia("(min-width: 1024px)").matches);
  }, []);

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
    ...(brandUrl ? { brand: brandUrl } : {}),
    ...(minPriceUrl !== undefined ? { minPrice: minPriceUrl } : {}),
    ...(maxPriceUrl !== undefined ? { maxPrice: maxPriceUrl } : {}),
    page,
    limit: 12,
    sort: sortUrl,
  });

  const kategoriList = kategoriQuery.data?.data ?? [];

  useEffect(() => {
    const namaKategori = kategoriUrl
      ? (kategoriList.find((item) => item.slug === kategoriUrl)?.name ??
        formatJudulDariSlug(kategoriUrl))
      : "";

    let judul = "Katalog Produk";

    if (queryUrl.trim()) {
      judul = `Cari "${queryUrl.trim()}"`;
    } else if (namaKategori && brandUrl.trim()) {
      judul = `${namaKategori} ${brandUrl.trim()}`;
    } else if (namaKategori) {
      judul = `Kategori ${namaKategori}`;
    } else if (brandUrl.trim()) {
      judul = `Produk ${brandUrl.trim()}`;
    }

    document.title = `${judul} | ZUGOCAM`;
  }, [queryUrl, kategoriUrl, brandUrl, kategoriList]);
  const produkMentah = produkQuery.data?.data ?? [];
  const meta = produkQuery.data?.meta;

  const produkDitampilkan = (() => {
    if (stokFilter === "tersedia") {
      return produkMentah.filter((item) => item.stock > 0);
    }
    if (stokFilter === "terbatas") {
      return produkMentah.filter((item) => item.stock > 0 && item.stock <= 5);
    }
    return produkMentah;
  })();

  function updateQueryUrl(
    updates: Record<string, string | number | undefined>,
    resetPage = true,
  ) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }

    if (resetPage && updates.page === undefined) {
      params.set("page", "1");
    }

    const qs = params.toString();
    router.push(qs ? `/produk?${qs}` : "/produk");
  }

  function handleCari(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateQueryUrl({ q: keyword.trim() || undefined });
  }

  function handleReset() {
    setKeyword("");
    setStokFilter("semua");
    router.push("/produk");
  }

  const kategoriAktifObj = kategoriList.find(
    (item) => item.slug === kategoriUrl,
  );
  const judulKoleksi = kategoriAktifObj
    ? `${kategoriAktifObj.name.toUpperCase()} COLLECTION`
    : brandUrl
      ? `${brandUrl.toUpperCase()} COLLECTION`
      : "KOLEKSI KAMERA & PRO GEAR";

  const deskripsiKoleksi = kategoriAktifObj?.description
    ? kategoriAktifObj.description
    : "Temukan berbagai kamera mirrorless, DSLR, lensa, drone, dan perlengkapan fotografi bergaransi resmi ZUGOCAM.";

  const labelHargaAktif = formatLabelHarga(minPriceUrl, maxPriceUrl);

  const jumlahFilterAktif =
    (queryUrl ? 1 : 0) +
    (kategoriUrl ? 1 : 0) +
    (brandUrl ? 1 : 0) +
    (labelHargaAktif ? 1 : 0) +
    (stokFilter !== "semua" ? 1 : 0);

  const nomorHalaman = meta
    ? buatNomorHalaman(meta.currentPage, meta.totalPages)
    : [];

  return (
    <div className="bg-[#F7F8FA] pb-6">
      {/* Header & Breadcrumb (Dark Premium) */}
      <div className="border-b-4 border-[#FFD400] bg-[#171717] py-6 text-white">
        <div className="container-zugocam">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#FFD400]"
            >
              <Home size={13} />
              <span>
                <T>{"Beranda"}</T>
              </span>
            </Link>
            <span>›</span>
            <Link
              href="/produk"
              className="transition-colors hover:text-[#FFD400]"
            >
              <T>{"Produk"}</T>
            </Link>
            {kategoriAktifObj && (
              <>
                <span>›</span>
                <span className="font-bold text-[#FFD400]">
                  {kategoriAktifObj.name}
                </span>
              </>
            )}
          </nav>

          {/* Judul + Counter */}
          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="flex items-start gap-3">
              <span className="mt-1 h-8 w-1.5 shrink-0 bg-[#FFD400]" />
              <div>
                <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {judulKoleksi}
                </h1>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neutral-300 sm:text-sm">
                  {deskripsiKoleksi}
                </p>
              </div>
            </div>

            <div className="shrink-0 border border-[#FFD400]/40 bg-[#0D0D0D] px-4 py-2.5 text-left md:text-right">
              <p className="text-[11px] uppercase tracking-wider text-neutral-400">
                <T>{"Menampilkan"}</T>
              </p>
              <p className="text-sm text-white">
                <span className="text-lg font-black text-[#FFD400]">
                  {meta?.totalItems ?? produkDitampilkan.length}
                </span>
                <T> </T>
                <T>{"produk ZUGOCAM."}</T>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bar Kategori Horizontal + 3 Banner Promo */}
      <JelajahiKategori
        showHeader={false}
        activeSlug={kategoriUrl}
        onSelectCategory={(slug) =>
          updateQueryUrl({ kategori: slug || undefined })
        }
      />

      <BannerPromoTiga />

      {/* Area Utama 2 Kolom: Sidebar Filter + Katalog Produk */}
      <section className="container-zugocam mt-7">
        <div
          className={`grid items-start gap-5 ${
            sidebarTerbuka
              ? "lg:grid-cols-[260px_minmax(0,1fr)]"
              : "grid-cols-1"
          }`}
        >
          {/* Sidebar Kiri */}
          {sidebarTerbuka && (
            <SidebarFilterProduk
              kategoriList={kategoriList}
              kategoriAktif={kategoriUrl}
              brandAktif={brandUrl}
              {...(minPriceUrl !== undefined
                ? { minPriceAktif: minPriceUrl }
                : {})}
              {...(maxPriceUrl !== undefined
                ? { maxPriceAktif: maxPriceUrl }
                : {})}
              stokAktif={stokFilter}
              onPilihKategori={(slug) =>
                updateQueryUrl({ kategori: slug || undefined })
              }
              onPilihBrand={(brand) =>
                updateQueryUrl({ brand: brand || undefined })
              }
              onTerapkanHarga={(minPrice, maxPrice) =>
                updateQueryUrl({ minPrice, maxPrice })
              }
              onPilihStok={(stok) => setStokFilter(stok)}
              onReset={handleReset}
              onTutup={() => setSidebarTerbuka(false)}
            />
          )}

          {/* Kanan: Toolbar + Chip Aktif + Grid/List + Pagination */}
          <div className="min-w-0 space-y-4">
            {/* Toolbar */}
            <div className="space-y-3 rounded-none border border-[#E5E7EB] bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSidebarTerbuka((prev) => !prev)}
                    className="inline-flex h-9 items-center gap-2 rounded-none bg-[#171717] px-3.5 text-[11px] font-black uppercase tracking-wider text-white transition-colors hover:bg-[#303030]"
                  >
                    <SlidersHorizontal size={13} className="text-[#FFD400]" />
                    <span>
                      <T>{"Filter Produk"}</T>
                      {jumlahFilterAktif > 0 ? ` (${jumlahFilterAktif})` : ""}
                    </span>
                  </button>

                  <form
                    onSubmit={handleCari}
                    className="relative flex items-center"
                  >
                    <Search
                      size={13}
                      className="pointer-events-none absolute left-2.5 text-[#858B96]"
                    />
                    <input
                      type="text"
                      value={keyword}
                      onChange={(event) => setKeyword(event.target.value)}
                      placeholder={t("Cari produk...")}
                      className="h-9 w-44 rounded-none border border-[#E5E7EB] bg-[#FAFAFB] pl-8 pr-3 text-xs text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:bg-white focus:outline-none sm:w-52"
                    />
                  </form>

                  <p className="text-xs text-[#737987]">
                    <T>
                      {produkQuery.isLoading
                        ? "Memuat produk..."
                        : `Menampilkan ${produkDitampilkan.length} dari ${meta?.totalItems ?? 0} produk`}
                    </T>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Urutkan */}
                  <div className="relative flex items-center">
                    <label htmlFor="produk-urutkan" className="sr-only">
                      <T>{"Urutkan produk"}</T>
                    </label>
                    <select
                      id="produk-urutkan"
                      value={sortUrl}
                      onChange={(event) =>
                        updateQueryUrl({ sort: event.target.value })
                      }
                      className="h-9 cursor-pointer appearance-none rounded-none border border-[#E5E7EB] bg-white pl-3 pr-8 text-xs font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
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
                      size={14}
                      className="pointer-events-none absolute right-2.5 text-[#737987]"
                    />
                  </div>

                  {/* Toggle Grid / List */}
                  <div className="flex items-center border border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => setTampilan("grid")}
                      aria-label={t("Tampilan grid")}
                      aria-pressed={tampilan === "grid"}
                      className={`flex size-9 items-center justify-center rounded-none transition-colors ${
                        tampilan === "grid"
                          ? "bg-[#FFD400] text-[#171717]"
                          : "bg-white text-[#525866] hover:bg-[#F4F5F7]"
                      }`}
                    >
                      <LayoutGrid size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setTampilan("list")}
                      aria-label={t("Tampilan daftar")}
                      aria-pressed={tampilan === "list"}
                      className={`flex size-9 items-center justify-center rounded-none border-l border-[#E5E7EB] transition-colors ${
                        tampilan === "list"
                          ? "bg-[#FFD400] text-[#171717]"
                          : "bg-white text-[#525866] hover:bg-[#F4F5F7]"
                      }`}
                    >
                      <List size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter Aktif Chips */}
              {jumlahFilterAktif > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F3F5] pt-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-[#737987]">
                      <T>{"Filter Aktif:"}</T>
                    </span>

                    {kategoriUrl && (
                      <button
                        type="button"
                        onClick={() => updateQueryUrl({ kategori: undefined })}
                        className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
                      >
                        <span>
                          <T>{"Kategori: "}</T>
                          {kategoriAktifObj?.name ?? kategoriUrl}
                        </span>
                        <X size={11} />
                      </button>
                    )}

                    {brandUrl && (
                      <button
                        type="button"
                        onClick={() => updateQueryUrl({ brand: undefined })}
                        className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
                      >
                        <span>
                          <T>{"Brand: "}</T>
                          {brandUrl}
                        </span>
                        <X size={11} />
                      </button>
                    )}

                    {labelHargaAktif && (
                      <button
                        type="button"
                        onClick={() =>
                          updateQueryUrl({
                            minPrice: undefined,
                            maxPrice: undefined,
                          })
                        }
                        className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
                      >
                        <span>
                          <T>{"Harga: "}</T>
                          {labelHargaAktif}
                        </span>
                        <X size={11} />
                      </button>
                    )}

                    {stokFilter !== "semua" && (
                      <button
                        type="button"
                        onClick={() => setStokFilter("semua")}
                        className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
                      >
                        <span>
                          <T>{"Ketersediaan:"}</T>
                          <T> </T>
                          <T>
                            {stokFilter === "tersedia"
                              ? "Ready Stock"
                              : "Stok Terbatas"}
                          </T>
                        </span>
                        <X size={11} />
                      </button>
                    )}

                    {queryUrl && (
                      <button
                        type="button"
                        onClick={() => updateQueryUrl({ q: undefined })}
                        className="inline-flex h-6 items-center gap-1 rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-2 text-[11px] font-semibold text-[#171717] hover:border-[#171717]"
                      >
                        <span>
                          <T>{"Cari: "}</T>
                          {queryUrl}
                        </span>
                        <X size={11} />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-[11px] font-bold text-[#737987] underline-offset-2 hover:text-[#171717] hover:underline"
                  >
                    <T>{"Hapus Semua"}</T>
                  </button>
                </div>
              )}
            </div>

            {/* Konten Produk */}
            {produkQuery.isLoading ? (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-80 animate-pulse rounded-none border border-[#E5E7EB] bg-white"
                  />
                ))}
              </div>
            ) : produkQuery.isError ? (
              <div className="rounded-none border border-red-200 bg-red-50 p-10 text-center">
                <PackageSearch size={40} className="mx-auto text-red-500" />
                <h2 className="mt-3 text-base font-bold text-[#171717]">
                  <T>{"Produk gagal dimuat"}</T>
                </h2>
                <p className="mt-1 text-xs text-[#737987]">
                  <T>
                    {"Pastikan koneksi ke server backend berjalan dengan baik."}
                  </T>
                </p>
                <button
                  type="button"
                  onClick={() => void produkQuery.refetch()}
                  className="mt-4 inline-flex items-center gap-2 rounded-none bg-[#171717] px-4 py-2 text-xs font-bold text-white hover:bg-[#303030]"
                >
                  <RotateCw size={14} />
                  <span>
                    <T>{"Coba Lagi"}</T>
                  </span>
                </button>
              </div>
            ) : produkDitampilkan.length === 0 ? (
              <div className="rounded-none border border-[#E5E7EB] bg-white px-6 py-14 text-center">
                <PackageSearch size={44} className="mx-auto text-[#B5BAC4]" />
                <h2 className="mt-4 text-lg font-bold text-[#171717]">
                  <T>{"Produk tidak ditemukan"}</T>
                </h2>
                <p className="mt-1.5 text-xs text-[#737987]">
                  <T>
                    {
                      "Coba ubah kata kunci, kategori, brand, atau rentang harga lainnya."
                    }
                  </T>
                </p>
                {jumlahFilterAktif > 0 && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-4 rounded-none bg-[#FFD400] px-4 py-2 text-xs font-black text-[#171717] hover:bg-[#E9BD00]"
                  >
                    <T>{"Reset Filter"}</T>
                  </button>
                )}
              </div>
            ) : (
              <>
                <GridProduk
                  produk={produkDitampilkan}
                  tampilan={tampilan}
                  kolom={4}
                />

                {/* Pagination Bernomor */}
                {meta && meta.totalPages > 1 && (
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 pt-2">
                    <button
                      type="button"
                      disabled={!meta.hasPreviousPage}
                      onClick={() => updateQueryUrl({ page: page - 1 }, false)}
                      className="inline-flex h-9 items-center gap-1 rounded-none border border-[#E5E7EB] bg-white px-3 text-xs font-bold text-[#171717] transition-colors hover:border-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={14} />
                      <span>
                        <T>{"Sebelumnya"}</T>
                      </span>
                    </button>

                    {nomorHalaman.map((item, idx) =>
                      item === "..." ? (
                        <span
                          key={`ellipsis-${idx}`}
                          className="px-2 text-xs font-bold text-[#737987]"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => updateQueryUrl({ page: item }, false)}
                          aria-current={
                            item === meta.currentPage ? "page" : undefined
                          }
                          className={`flex size-9 items-center justify-center rounded-none border text-xs font-black transition-colors ${
                            item === meta.currentPage
                              ? "border-[#FFD400] bg-[#FFD400] text-[#171717]"
                              : "border-[#E5E7EB] bg-white text-[#171717] hover:border-[#171717]"
                          }`}
                        >
                          {item}
                        </button>
                      ),
                    )}

                    <button
                      type="button"
                      disabled={!meta.hasNextPage}
                      onClick={() => updateQueryUrl({ page: page + 1 }, false)}
                      className="inline-flex h-9 items-center gap-1 rounded-none border border-[#E5E7EB] bg-white px-3 text-xs font-bold text-[#171717] transition-colors hover:border-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span>
                        <T>{"Selanjutnya"}</T>
                      </span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Terakhir Dilihat di Bawah Pagination */}
      <TerakhirDilihat />
    </div>
  );
}

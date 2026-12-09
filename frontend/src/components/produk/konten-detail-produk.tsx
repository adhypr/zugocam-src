"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Heart,
  Home,
  Minus,
  PackageCheck,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Truck,
  XCircle,
} from "lucide-react";

import { TerakhirDilihat } from "@/components/beranda/terakhir-dilihat";
import { BagianUlasanProduk } from "@/components/produk/bagian-ulasan-produk";
import { GaleriProduk } from "@/components/produk/galeri-produk";
import { ProdukTerkaitBundle } from "@/components/produk/produk-terkait-bundle";
import { SpesifikasiProduk } from "@/components/produk/spesifikasi-produk";
import { TabInformasiProduk } from "@/components/produk/tab-informasi-produk";
import { TanyaJawabProduk } from "@/components/produk/tanya-jawab-produk";
import { useDetailProduk } from "@/features/produk/produk.hooks";
import { useUlasanProduk } from "@/features/ulasan/ulasan.hooks";
import { useAksiBelanja } from "@/features/keranjang/use-aksi-belanja";
import { formatRupiah } from "@/lib/format-rupiah";
import { useTerakhirDilihatStore } from "@/features/produk/terakhir-dilihat.store";

export function KontenDetailProduk() {
  const { t } = useBahasa();

  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = typeof params.slug === "string" ? params.slug : "";

  const { data, isLoading, isError, refetch } = useDetailProduk(slug);
  const produk = data?.data.product;

  const { data: ulasanRes, isLoading: ulasanLoading } = useUlasanProduk(
    produk?.id ?? "",
    1,
    10,
  );
  const reviews = ulasanRes?.data.reviews ?? [];
  const summaryUlasan = ulasanRes?.data.summary;
  const totalReviews = summaryUlasan?.totalReviews ?? 0;
  const averageRating = summaryUlasan?.averageRating ?? 0;

  const { isInWishlist, toggleWishlist, tambahKeKeranjang } = useAksiBelanja();
  const catatTerakhirDilihat = useTerakhirDilihatStore(
    (state) => state.catatProduk,
  );

  const [qty, setQty] = useState(1);
  const [linkDisalin, setLinkDisalin] = useState(false);
  const [sedangBeli, setSedangBeli] = useState(false);

  useEffect(() => {
    if (!produk) return;
    catatTerakhirDilihat(produk);
  }, [produk, catatTerakhirDilihat]);

  useEffect(() => {
    if (produk?.name) {
      document.title = `${produk.name} | ZUGOCAM`;
    }
  }, [produk?.name]);

  if (isLoading) {
    return (
      <div className="bg-[#F7F8FA] py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 h-4 w-72 animate-pulse bg-[#E5E7EB]" />
          <div className="grid gap-8 border border-[#E5E7EB] bg-white p-6 lg:grid-cols-2">
            <div className="aspect-square animate-pulse bg-[#F4F5F7]" />
            <div className="space-y-4">
              <div className="h-4 w-40 animate-pulse bg-[#E5E7EB]" />
              <div className="h-8 w-4/5 animate-pulse bg-[#E5E7EB]" />
              <div className="h-10 w-48 animate-pulse bg-[#E5E7EB]" />
              <div className="h-12 w-full animate-pulse bg-[#E5E7EB]" />
              <div className="h-12 w-full animate-pulse bg-[#E5E7EB]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !produk) {
    return (
      <div className="bg-[#F7F8FA] py-16">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <div className="rounded-none border border-[#E5E7EB] bg-white p-10">
            <h1 className="text-xl font-black uppercase text-[#171717]">
              <T>{"Produk tidak ditemukan"}</T>
            </h1>
            <p className="mt-2 text-sm text-[#737373]">
              <T>
                {
                  "Produk mungkin sudah tidak aktif atau gagal dimuat dari server."
                }
              </T>
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-none border border-[#171717] px-5 py-2.5 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#171717] hover:text-white"
              >
                <T>{"Coba Lagi"}</T>
              </button>
              <Link
                href="/produk"
                className="rounded-none bg-[#FFD400] px-5 py-2.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
              >
                <T>{"Ke Katalog Produk"}</T>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const diWishlist = isInWishlist(produk.id);
  const stokHabis = produk.stock <= 0;
  const qtyAktif = stokHabis ? 1 : Math.min(qty, produk.stock);

  const brandProduk = produk.brand ?? "ZUGOCAM";

  const payloadProduk = {
    id: produk.id,
    name: produk.name,
    slug: produk.slug,
    sku: produk.sku,
    brand: produk.brand,
    price: produk.price,
    stock: produk.stock,
    imageUrl: produk.imageUrl,
  };

  function handleTambahKeranjang() {
    if (stokHabis) return;
    tambahKeKeranjang(payloadProduk, qtyAktif);
  }

  function handleBeliSekarang() {
    if (stokHabis || sedangBeli) return;
    setSedangBeli(true);
    try {
      const berhasil = tambahKeKeranjang(payloadProduk, qtyAktif);
      if (berhasil) {
        router.push("/checkout");
      }
    } finally {
      setSedangBeli(false);
    }
  }

  async function handleSalinLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkDisalin(true);
      setTimeout(() => setLinkDisalin(false), 2000);
    } catch {
      setLinkDisalin(false);
    }
  }

  function scrollKeUlasan() {
    const target = document.getElementById("ulasan-produk");
    target?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="bg-[#F7F8FA] pb-12 pt-5">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[#737373]"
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
          <Link href="/produk" className="font-medium hover:text-[#171717]">
            <T>{"Produk"}</T>
          </Link>
          <ChevronRight className="size-3.5 text-[#A3A3A3]" />
          <Link
            href={`/produk?kategori=${encodeURIComponent(produk.category.slug)}`}
            className="font-medium hover:text-[#171717]"
          >
            {produk.category.name}
          </Link>
          <ChevronRight className="size-3.5 text-[#A3A3A3]" />
          <Link
            href={`/produk?brand=${encodeURIComponent(brandProduk)}`}
            className="font-medium hover:text-[#171717]"
          >
            {brandProduk}
          </Link>
          <ChevronRight className="size-3.5 text-[#A3A3A3]" />
          <span className="truncate font-bold text-[#171717]">
            {produk.name}
          </span>
        </nav>

        {/* Hero 2-Kolom: Galeri + Info Pembelian */}
        <section className="rounded-none border border-[#E5E7EB] bg-white p-5 lg:p-6">
          <div className="grid gap-8 lg:grid-cols-[1.02fr_1fr]">
            <GaleriProduk
              name={produk.name}
              imageUrl={produk.imageUrl}
              gallery={produk.gallery ?? []}
              badgeLabel={produk.category.name}
            />

            <div className="flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                {/* Eyebrow Kategori | Brand */}
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                  {produk.category.name} &nbsp;|&nbsp; {brandProduk}
                </p>

                {/* Nama Produk */}
                <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717] sm:text-3xl">
                  {produk.name}
                </h1>

                {/* Brand & SKU */}
                <p className="text-xs text-[#525252]">
                  <T>{"Brand:"}</T>
                  <T> </T>
                  <Link
                    href={`/produk?brand=${encodeURIComponent(brandProduk)}`}
                    className="font-bold text-[#171717] hover:underline"
                  >
                    {brandProduk}
                  </Link>
                  <T> </T>
                  &nbsp;|&nbsp; SKU:<T> </T>
                  <span className="font-semibold text-[#171717]">
                    {produk.sku}
                  </span>
                </p>

                {/* Rating */}
                <button
                  type="button"
                  onClick={scrollKeUlasan}
                  className="inline-flex items-center gap-2 text-xs text-[#525252] transition hover:text-[#171717]"
                >
                  <span className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((bintang) => (
                      <Star
                        key={bintang}
                        className={`size-4 ${
                          bintang <= Math.round(averageRating)
                            ? "fill-[#FFD400] text-[#FFD400]"
                            : "fill-[#E5E7EB] text-[#E5E7EB]"
                        }`}
                      />
                    ))}
                  </span>
                  <span className="font-semibold">
                    ({totalReviews}
                    <T>{" Review)"}</T>
                  </span>
                </button>

                {/* Harga */}
                <div className="pt-1">
                  <p className="text-3xl font-black tracking-tight text-[#171717]">
                    {formatRupiah(produk.price)}
                  </p>
                </div>

                {/* Strip Promo */}
                <div className="flex items-center gap-2 border-l-4 border-[#FFD400] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#171717]">
                  <Tag className="size-3.5 shrink-0 text-[#171717]" />
                  <span>
                    <strong>
                      <T>{"Promo Spesial:"}</T>
                    </strong>
                    <T>
                      {" Garansi resmi & penawaran menarik tersedia di halaman"}
                    </T>
                    <T> </T>
                    <Link
                      href="/promo"
                      className="font-bold underline hover:text-[#525252]"
                    >
                      <T>{"Promo ZUGOCAM"}</T>
                    </Link>
                    .
                  </span>
                </div>

                {/* Status Stok */}
                <div className="flex items-center gap-2 pt-1 text-xs">
                  {stokHabis ? (
                    <>
                      <XCircle className="size-4 text-[#DC2626]" />
                      <span className="font-black uppercase text-[#DC2626]">
                        <T>{"Stok Habis"}</T>
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4 text-[#16A34A]" />
                      <span className="font-black uppercase text-[#16A34A]">
                        <T>{"Tersedia"}</T>
                      </span>
                      <span className="text-[#D4D4D4]">|</span>
                      <span className="font-medium text-[#525252]">
                        <T>{"Stok:"}</T>
                        <T> </T>
                        <strong className="text-[#171717]">
                          {produk.stock} unit
                        </strong>
                      </span>
                    </>
                  )}
                </div>

                {/* Baris Jumlah + Wishlist + Bagikan */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <span className="text-xs font-bold text-[#525252]">
                    <T>{"Jumlah:"}</T>
                  </span>
                  <div className="inline-flex h-10 items-center rounded-none border border-[#D4D4D4] bg-white">
                    <button
                      type="button"
                      onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                      disabled={stokHabis || qtyAktif <= 1}
                      aria-label={t("Kurangi jumlah")}
                      className="flex h-full w-9 items-center justify-center border-r border-[#D4D4D4] text-[#525252] transition hover:bg-[#F9FAFB] disabled:opacity-40"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-11 text-center text-xs font-black text-[#171717]">
                      {qtyAktif}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQty((prev) => Math.min(produk.stock, prev + 1))
                      }
                      disabled={stokHabis || qtyAktif >= produk.stock}
                      aria-label={t("Tambah jumlah")}
                      className="flex h-full w-9 items-center justify-center border-l border-[#D4D4D4] text-[#525252] transition hover:bg-[#F9FAFB] disabled:opacity-40"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(payloadProduk)}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-none border px-4 text-xs font-bold transition ${
                      diWishlist
                        ? "border-[#171717] bg-[#171717] text-white"
                        : "border-[#D4D4D4] bg-white text-[#171717] hover:border-[#171717]"
                    }`}
                  >
                    <Heart
                      className={`size-3.5 ${diWishlist ? "fill-white" : ""}`}
                    />
                    <T>{diWishlist ? "Tersimpan" : "Wishlist"}</T>
                  </button>

                  <button
                    type="button"
                    onClick={handleSalinLink}
                    className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#D4D4D4] bg-white px-4 text-xs font-bold text-[#171717] transition hover:border-[#171717]"
                  >
                    <Share2 className="size-3.5" />
                    <T>{linkDisalin ? "Tersalin!" : "Bagikan"}</T>
                  </button>
                </div>

                {/* Tombol CTA Utama: BELI SEKARANG & TAMBAH KE KERANJANG */}
                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    disabled={stokHabis || sedangBeli}
                    onClick={handleBeliSekarang}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-6 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingCart className="size-4" />
                    <T>
                      {stokHabis
                        ? "Stok Habis"
                        : sedangBeli
                          ? "Memproses..."
                          : "Beli Sekarang"}
                    </T>
                  </button>

                  <button
                    type="button"
                    disabled={stokHabis}
                    onClick={handleTambahKeranjang}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-6 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingCart className="size-4" />
                    <T>{"Tambah ke Keranjang"}</T>
                  </button>
                </div>
              </div>

              {/* 4 Trust Badges */}
              <div className="grid grid-cols-2 gap-3 border-t border-[#E5E7EB] pt-4 sm:grid-cols-4">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#171717]" />
                  <div>
                    <p className="text-[11px] font-bold text-[#171717]">
                      <T>{"Produk Original"}</T>
                    </p>
                    <p className="text-[10px] text-[#737373]">
                      <T>{"Jaminan keaslian"}</T>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <PackageCheck className="mt-0.5 size-4 shrink-0 text-[#171717]" />
                  <div>
                    <p className="text-[11px] font-bold text-[#171717]">
                      <T>{"Pengemasan"}</T>
                    </p>
                    <p className="text-[10px] text-[#737373]">
                      <T>{"Aman & rapi"}</T>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Truck className="mt-0.5 size-4 shrink-0 text-[#171717]" />
                  <div>
                    <p className="text-[11px] font-bold text-[#171717]">
                      <T>{"Pengiriman"}</T>
                    </p>
                    <p className="text-[10px] text-[#737373]">
                      <T>{"Cepat & terpercaya"}</T>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CreditCard className="mt-0.5 size-4 shrink-0 text-[#171717]" />
                  <div>
                    <p className="text-[11px] font-bold text-[#171717]">
                      <T>{"Pembayaran"}</T>
                    </p>
                    <p className="text-[10px] text-[#737373]">
                      <T>{"Aman & beragam"}</T>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tengah 2-Kolom: Spesifikasi Produk + Tab Informasi & Ongkir */}
        <section className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <SpesifikasiProduk
            specifications={produk.specifications}
            produkInfo={{
              name: produk.name,
              categoryName: produk.category.name,
              brand: brandProduk,
              sku: produk.sku,
              stock: produk.stock,
            }}
          />

          <TabInformasiProduk
            productName={produk.name}
            productSlug={produk.slug}
            description={produk.description}
            specifications={produk.specifications}
            totalReviews={totalReviews}
            averageRating={averageRating}
            onPilihTabReview={scrollKeUlasan}
          />
        </section>

        {/* Review & Penilaian */}
        <BagianUlasanProduk
          reviews={reviews}
          summary={summaryUlasan}
          sedangMemuat={ulasanLoading}
        />

        {/* Tanya Jawab Produk */}
        <TanyaJawabProduk
          productName={produk.name}
          productSlug={produk.slug}
          categoryName={produk.category.name}
        />

        {/* Produk Terkait + Sering Dibeli Bersama */}
        <ProdukTerkaitBundle produkUtama={produk} />

        {/* Produk yang Baru Dilihat */}
        <TerakhirDilihat />
      </div>
    </div>
  );
}

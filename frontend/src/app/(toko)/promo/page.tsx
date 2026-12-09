"use client";
import { T } from "@/i18n/text";

import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Gift,
  Home,
  Percent,
  RefreshCw,
  ShoppingCart,
  Tag,
} from "lucide-react";

import { TerakhirDilihat } from "@/components/beranda/terakhir-dilihat";
import { KartuProduk } from "@/components/produk/kartu-produk";
import { KartuPromo } from "@/components/promo/kartu-promo";
import { useDaftarProduk } from "@/features/produk/produk.hooks";
import { usePromoPublik } from "@/features/promo/promo.hooks";

const CARA_PAKAI_VOUCHER = [
  {
    nomor: "01",
    judul: "Salin Kode Voucher",
    deskripsi:
      "Pilih voucher promo aktif di bawah, periksa periode berlaku & minimal belanja, lalu klik tombol Salin.",
  },
  {
    nomor: "02",
    judul: "Pilih Gear di Katalog",
    deskripsi:
      "Tambahkan kamera, lensa, drone, atau aksesoris yang memenuhi syarat ke keranjang belanja Anda.",
  },
  {
    nomor: "03",
    judul: "Tempel di Keranjang",
    deskripsi:
      "Buka halaman Keranjang, tempel kode pada kotak Masukkan Kode Voucher, lalu tekan Gunakan.",
  },
  {
    nomor: "04",
    judul: "Potongan Otomatis",
    deskripsi:
      "Nominal diskon langsung dihitung sistem dan tercatat hingga tahap checkout & pembayaran.",
  },
] as const;

export default function PromoPage() {
  const {
    data: promos,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = usePromoPublik();

  const produkQuery = useDaftarProduk({
    limit: 4,
    page: 1,
    sort: "newest",
  });

  const jumlahPromo = promos?.length ?? 0;
  const produkPilihan = produkQuery.data?.data ?? [];

  return (
    <main className="min-h-screen bg-[#F7F8FA] pb-16">
      {/* Header Hitam Premium */}
      <section className="border-b-4 border-[#FFD400] bg-[#171717] py-6 text-white">
        <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-neutral-400"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#FFD400]"
            >
              <Home className="size-3.5" />
              <span>
                <T>{"Beranda"}</T>
              </span>
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="font-bold text-[#FFD400]">
              <T>{"Promo & Voucher"}</T>
            </span>
          </nav>

          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-1 h-8 w-1.5 shrink-0 bg-[#FFD400]" />
              <div>
                <h1 className="text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  <T>{"Promo & Kode Voucher ZUGOCAM"}</T>
                </h1>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-neutral-300 sm:text-sm">
                  <T>
                    {
                      "Cek daftar kode voucher resmi yang sedang berlangsung lengkap dengan masa berlaku, besaran potongan, syarat minimal belanja, dan produk ZUGOCAM yang dapat dibeli."
                    }
                  </T>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 border border-[#FFD400]/40 bg-[#0D0D0D] px-4 py-2.5">
                <span className="flex size-9 items-center justify-center bg-[#FFD400] text-[#171717]">
                  <Gift className="size-4" />
                </span>
                <div>
                  <p className="text-lg font-black leading-none text-[#FFD400]">
                    {isLoading ? "—" : jumlahPromo}
                  </p>
                  <p className="mt-1 text-[11px] text-neutral-300">
                    <T>{"Promo Aktif"}</T>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 border border-white/20 bg-[#0D0D0D] px-4 py-2.5">
                <span className="flex size-9 items-center justify-center border border-[#FFD400] text-[#FFD400]">
                  <Percent className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-black uppercase text-white">
                    <T>{"Semua Gear"}</T>
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-400">
                    <T>{"Sesuai S&K Voucher"}</T>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Section 1: Daftar Promo & Voucher Aktif */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-5 w-1.5 bg-[#FFD400]" />
                <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
                  <T>{"Voucher Promo Tersedia"}</T>
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#525252]">
                <T>
                  {
                    "Salin kode voucher aktif di bawah ini dan gunakan di halaman Keranjang sebelum checkout."
                  }
                </T>
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-4 text-xs font-black uppercase text-[#171717] shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFD400] hover:shadow-[4px_4px_0px_0px_#171717] disabled:opacity-50"
            >
              <RefreshCw
                className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
              />
              <span>
                <T>{"Segarkan"}</T>
              </span>
            </button>
          </div>

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="h-80 animate-pulse rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-none border border-[#171717] bg-white p-8 text-center shadow-[4px_4px_0px_0px_#171717]">
              <h3 className="text-sm font-black uppercase text-[#171717]">
                <T>{"Promo Gagal Dimuat"}</T>
              </h3>
              <p className="mt-1.5 text-xs text-[#525252]">
                <T>{"Periksa koneksi ke server ZUGOCAM lalu coba kembali."}</T>
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717]"
              >
                <RefreshCw className="size-3.5" />
                <span>
                  <T>{"Coba Lagi"}</T>
                </span>
              </button>
            </div>
          ) : promos && promos.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {promos.map((promo) => (
                <KartuPromo key={promo.id} promo={promo} />
              ))}
            </div>
          ) : (
            <div className="rounded-none border border-[#171717] bg-white px-6 py-12 text-center shadow-[4px_4px_0px_0px_#171717]">
              <div className="mx-auto flex size-14 items-center justify-center border border-[#171717] bg-[#FFD400] text-[#171717]">
                <Gift className="size-7" />
              </div>
              <h3 className="mt-4 text-base font-black uppercase text-[#171717]">
                <T>{"Belum Ada Kode Promo Aktif"}</T>
              </h3>
              <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-[#525252]">
                <T>
                  {
                    "Saat ini belum ada voucher promo aktif yang dijadwalkan di database. Admin dapat menambahkan kode voucher baru (tanggal mulai–berakhir, diskon % / nominal) melalui menu Manajemen Promo di dashboard admin."
                  }
                </T>
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/produk"
                  className="inline-flex h-10 items-center gap-1.5 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
                >
                  <Tag className="size-3.5" />
                  <span>
                    <T>{"Jelajahi Katalog Produk"}</T>
                  </span>
                </Link>
                <Link
                  href="/keranjang"
                  className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-5 text-xs font-bold uppercase text-[#171717] hover:bg-[#F9FAFB]"
                >
                  <ShoppingCart className="size-3.5" />
                  <span>
                    <T>{"Ke Keranjang"}</T>
                  </span>
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Section 2: Cara Menggunakan Kode Voucher */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
              <T>{"Cara Menggunakan Kode Voucher"}</T>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CARA_PAKAI_VOUCHER.map((langkah) => (
              <div
                key={langkah.nomor}
                className="rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717]"
              >
                <span className="inline-block bg-[#FFD400] px-2.5 py-0.5 font-mono text-xs font-black text-[#171717]">
                  <T>{"LANGKAH "}</T>
                  <T>{langkah.nomor}</T>
                </span>
                <h3 className="mt-3 text-sm font-black uppercase text-[#171717]">
                  <T>{langkah.judul}</T>
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                  <T>{langkah.deskripsi}</T>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Produk ZUGOCAM Siap Promo */}
        {produkPilihan.length > 0 && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-1.5 bg-[#FFD400]" />
                  <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
                    <T>{"Produk Pilihan yang Bisa Memakai Voucher"}</T>
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[#525252]">
                  <T>
                    {
                      "Semua produk di bawah dapat menggunakan voucher aktif selama memenuhi syarat minimal belanja."
                    }
                  </T>
                </p>
              </div>

              <Link
                href="/produk"
                className="inline-flex items-center gap-1 text-xs font-black uppercase text-[#171717] hover:underline"
              >
                <span>
                  <T>{"Lihat Semua Produk"}</T>
                </span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {produkPilihan.map((produk) => (
                <KartuProduk key={produk.id} produk={produk} />
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Banner CTA Bawah */}
        <section className="rounded-none border border-[#171717] bg-[#FFD400] p-6 shadow-[5px_5px_0px_0px_#171717]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-black uppercase text-[#171717]">
                <T>{"Siap Upgrade Gear Fotografi Anda?"}</T>
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#171717]/80 sm:text-sm">
                <T>
                  {
                    "Jelajahi kamera mirrorless, lensa prime, drone, dan aksesoris resmi ZUGOCAM lalu terapkan voucher Anda di keranjang."
                  }
                </T>
              </p>
            </div>

            <Link
              href="/produk"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-none bg-[#171717] px-6 text-xs font-black uppercase tracking-wider text-[#FFD400] transition hover:bg-[#303030]"
            >
              <span>
                <T>{"Belanja Sekarang"}</T>
              </span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Terakhir Dilihat */}
        <TerakhirDilihat />
      </div>
    </main>
  );
}

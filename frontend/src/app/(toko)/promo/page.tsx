"use client";

import Link from "next/link";

import {
  ArrowLeft,
  Gift,
  LoaderCircle,
  RefreshCw,
  Tag,
} from "lucide-react";

import {
  KartuPromo,
} from "../../../components/promo/kartu-promo";

import {
  usePromoPublik,
} from "../../../features/promo/promo.hooks";

export default function PromoPage() {
  const {
    data: promos,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = usePromoPublik();

  const kontenPromo = (() => {
    if (isLoading) {
      return (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
          <LoaderCircle className="h-9 w-9 animate-spin text-amber-500" />

          <p className="mt-4 text-sm text-neutral-500">
            Memuat penawaran promo...
          </p>
        </div>
      );
    }

    if (isError) {
      return (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-900 dark:bg-neutral-900">
          <h3 className="font-semibold text-neutral-900 dark:text-white">
            Promo gagal dimuat
          </h3>

          <p className="mt-2 text-sm text-neutral-500">
            Periksa koneksi internet atau coba kembali.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-5 rounded-lg bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-amber-400 dark:text-neutral-950"
          >
            Coba Lagi
          </button>
        </div>
      );
    }

    if (promos && promos.length > 0) {
      return (
        <>
          <div className="mb-5 flex items-center gap-2 text-sm text-neutral-500">
            <Gift className="h-4 w-4 text-amber-500" />

            <span>
              {promos.length} penawaran tersedia
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {promos.map((promo) => (
              <KartuPromo
                key={promo.id}
                promo={promo}
              />
            ))}
          </div>
        </>
      );
    }

    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 text-center dark:border-neutral-700 dark:bg-neutral-900">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950">
          <Gift className="h-8 w-8 text-amber-600 dark:text-amber-400" />
        </div>

        <h3 className="mt-5 text-lg font-bold text-neutral-900 dark:text-white">
          Belum ada promo tersedia
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
          Saat ini belum ada penawaran yang dapat digunakan.
          Silakan kunjungi kembali halaman ini.
        </p>

        <Link
          href="/"
          className="mt-6 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-amber-300"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  })();

  return (
    <main className="min-h-screen bg-neutral-50 pb-20 dark:bg-neutral-950">
      <section className="relative overflow-hidden bg-neutral-950">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl" />

        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-orange-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-neutral-300 transition hover:text-amber-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke beranda
          </Link>

          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
              <Gift className="h-4 w-4" />
              Penawaran spesial ZUGOCAM
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              <span className="block">
                Promo terbaik
              </span>

              <span className="block text-amber-400">
                untuk perlengkapan kameramu.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-neutral-300 sm:text-lg">
              Temukan berbagai penawaran menarik untuk
              kebutuhan fotografi dan videografi.
              Gunakan kode promo yang tersedia saat
              melakukan checkout.
            </p>

            <Link
              href="/produk"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-neutral-950 transition hover:bg-amber-300"
            >
              <Tag className="h-4 w-4" />
              Jelajahi Produk
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Special offers
            </p>

            <h2 className="mt-2 text-2xl font-bold text-neutral-900 dark:text-white sm:text-3xl">
              Promo tersedia
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              Pilih penawaran yang sesuai dengan kebutuhanmu.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 sm:self-auto"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                isFetching ? "animate-spin" : ""
              }`}
            />

            Segarkan
          </button>
        </div>

        {kontenPromo}
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-linear-to-r from-amber-400 to-orange-400 p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-black text-neutral-950 sm:text-2xl">
                Temukan kamera impianmu.
              </h2>

              <p className="mt-2 text-sm text-neutral-800">
                Jelajahi produk ZUGOCAM dan manfaatkan penawaran
                yang tersedia.
              </p>
            </div>

            <Link
              href="/produk"
              className="inline-flex items-center justify-center rounded-xl bg-neutral-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-neutral-800"
            >
              Belanja Sekarang
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

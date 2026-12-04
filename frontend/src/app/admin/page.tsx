"use client";

import {
  useState,
} from "react";

import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  LoaderCircle,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

import {
  useDashboard,
} from "@/features/dashboard/dashboard.hooks";

import type {
  PeriodeDashboard,
} from "@/features/dashboard/dashboard.types";

import { KartuStatistik } from "@/components/admin/kartu-statistik";

import { GrafikPenjualan } from "@/components/admin/grafik-penjualan";

import { TabelPesananTerbaru } from "@/components/admin/tabel-pesanan-terbaru";

// Format Rupiah untuk statistik.
function formatRupiah(
  nilai: string,
): string {
  const jumlah = Number(nilai);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(
    Number.isFinite(jumlah) ? jumlah : 0,
  );
}

// Label periode dashboard.
function labelPeriode(
  period: PeriodeDashboard,
): string {
  const label: Record<
    PeriodeDashboard,
    string
  > = {
    "7d": "7 hari terakhir",
    "30d": "30 hari terakhir",
    "90d": "90 hari terakhir",
    "12m": "12 bulan terakhir",
  };

  return label[period];
}

// Halaman utama administrator.
export default function HalamanDashboardAdmin() {
  const [period, setPeriod] =
    useState<PeriodeDashboard>("30d");

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useDashboard(period);

  const dashboard = data?.data;

  // Tampilan loading.
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-neutral-500">
          <LoaderCircle className="size-7 animate-spin text-yellow-600" />

          <p className="text-xs font-semibold">
            Memuat dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Tampilan ketika akses ditolak atau API gagal.
  if (isError || !dashboard) {
    return (
      <section className="rounded-2xl border border-neutral-200 bg-white p-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle className="size-7" />
        </div>

        <h2 className="mt-5 text-lg font-extrabold text-neutral-950">
          Dashboard tidak dapat dimuat
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500">
          {error instanceof Error
            ? error.message
            : "Periksa koneksi backend dan hak akses akun administrator."}
        </p>

        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 hover:bg-yellow-300"
        >
          Muat ulang dashboard
          <ArrowRight className="size-4" />
        </button>

        <p className="mt-4 text-[10px] text-neutral-400">
          Pastikan akun yang digunakan mempunyai role ADMIN.
        </p>
      </section>
    );
  }

  const statistik = dashboard.summary;

  return (
    <div className="space-y-7">
      {/* Judul dan filter periode. */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
            Overview
          </p>

          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
            Ringkasan toko
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Pantau kondisi operasional dan penjualan Zugocam.
          </p>
        </div>

        <label className="flex items-center gap-3 text-xs font-semibold text-neutral-600">
          Periode

          <select
            value={period}
            onChange={(event) => {
              setPeriod(
                event.target.value as PeriodeDashboard,
              );
            }}
            className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-semibold outline-none focus:border-yellow-400"
          >
            <option value="7d">
              7 hari
            </option>

            <option value="30d">
              30 hari
            </option>

            <option value="90d">
              90 hari
            </option>

            <option value="12m">
              12 bulan
            </option>
          </select>
        </label>
      </section>

      {/* Indikator pembaruan. */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-neutral-400">
          Statistik penjualan: {labelPeriode(period)}
        </p>

        {isFetching && (
          <span className="inline-flex items-center gap-2 text-[10px] text-neutral-400">
            <LoaderCircle className="size-3 animate-spin" />
            Memperbarui data
          </span>
        )}
      </div>

      {/* Kartu statistik utama. */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KartuStatistik
          title="Pendapatan"
          value={formatRupiah(
            statistik.totalRevenue,
          )}
          description={labelPeriode(period)}
          icon={Wallet}
        />

        <KartuStatistik
          title="Total pesanan"
          value={statistik.totalOrders.toLocaleString("id-ID")}
          description="Seluruh pesanan tersimpan"
          icon={ShoppingBag}
        />

        <KartuStatistik
          title="Pelanggan"
          value={statistik.totalCustomers.toLocaleString("id-ID")}
          description="Total akun pelanggan"
          icon={Users}
        />

        <KartuStatistik
          title="Produk aktif"
          value={statistik.activeProducts.toLocaleString("id-ID")}
          description="Produk aktif di katalog"
          icon={Package}
        />
      </section>

      {/* Grafik penjualan. */}
      <section>
        <GrafikPenjualan
          data={dashboard.sales}
          totalRevenue={statistik.totalRevenue}
        />
      </section>

      {/* Statistik operasional tambahan. */}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
          <div>
            <p className="text-xs font-semibold text-neutral-500">
              Menunggu pembayaran
            </p>

            <p className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-950">
              {statistik.pendingOrders.toLocaleString("id-ID")}
            </p>

            <p className="mt-1 text-[10px] text-neutral-400">
              Pesanan yang perlu dipantau
            </p>
          </div>

          <div className="flex size-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <ShoppingBag className="size-5" />
          </div>
        </article>

        <article className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
          <div>
            <p className="text-xs font-semibold text-neutral-500">
              Stok produk rendah
            </p>

            <p className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-950">
              {statistik.lowStockProducts.toLocaleString("id-ID")}
            </p>

            <p className="mt-1 text-[10px] text-neutral-400">
              Produk aktif dengan stok maksimal 5 unit
            </p>
          </div>

          <div className="flex size-12 items-center justify-center rounded-xl bg-red-100 text-red-700">
            <Package className="size-5" />
          </div>
        </article>
      </section>

      {/* Tabel pesanan terbaru. */}
      <section>
        <TabelPesananTerbaru
          data={dashboard.recentOrders}
        />
      </section>

      {/* Informasi pembaruan data. */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5">
        <p className="text-[10px] text-neutral-400">
          Data diambil langsung dari database Zugocam.
        </p>

        <p className="text-[10px] text-neutral-400">
          Pembaruan:{" "}
          {new Intl.DateTimeFormat("id-ID", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(dashboard.generatedAt))}
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[10px] font-bold text-neutral-600 hover:text-yellow-800"
        >
          Lihat toko
          <TrendingUp className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

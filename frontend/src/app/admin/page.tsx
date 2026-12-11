"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  LoaderCircle,
  Package,
  ShoppingCart,
  Users,
  Wallet,
} from "lucide-react";

import { GrafikPenjualan } from "@/components/admin/grafik-penjualan";
import { KartuStatistik } from "@/components/admin/kartu-statistik";
import { StatusPesananDonut } from "@/components/admin/status-pesanan-donut";
import { TabelPesananTerbaru } from "@/components/admin/tabel-pesanan-terbaru";
import { TabelStokMenipis } from "@/components/admin/tabel-stok-menipis";
import { useDashboard } from "@/features/dashboard/dashboard.hooks";
import type { PeriodeDashboard } from "@/features/dashboard/dashboard.types";
import { useDaftarProdukAdmin } from "@/features/produk/produk.hooks";
import { apiClient } from "@/lib/api-client";

function formatRupiah(nilai: string): string {
  const jumlah = Number(nilai);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(jumlah) ? jumlah : 0);
}

function labelPeriode(period: PeriodeDashboard): string {
  const label: Record<PeriodeDashboard, string> = {
    "7d": "7 hari terakhir",
    "30d": "30 hari terakhir",
    "90d": "90 hari terakhir",
    "12m": "12 bulan terakhir",
  };
  return label[period];
}

export default function HalamanDashboardAdmin() {
  const [period, setPeriod] = useState<PeriodeDashboard>("30d");

  const { data, isLoading, isError, error, refetch, isFetching } =
    useDashboard(period);

  const pesananDonutQuery = useQuery({
    queryKey: ["admin", "orders", "donut-summary"],
    queryFn: () =>
      apiClient.get<{
        success: boolean;
        data:
          Array<{ status: string }> | { orders?: Array<{ status: string }> };
      }>("/admin/orders?page=1&limit=100"),
    enabled: Boolean(data?.data),
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const produkAdminQuery = useDaftarProdukAdmin({
    page: 1,
    limit: 100,
  });

  const dashboard = data?.data;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#525252]">
          <LoaderCircle className="size-7 animate-spin text-[#171717]" />
          <p className="text-xs font-bold uppercase tracking-wider">
            Memuat Dashboard Admin...
          </p>
        </div>
      </div>
    );
  }

  if (isError || !dashboard) {
    return (
      <section className="rounded-none border border-[#171717] bg-white p-8 text-center shadow-[4px_4px_0px_0px_#171717]">
        <div className="mx-auto flex size-14 items-center justify-center border border-[#171717] bg-red-50 text-red-600">
          <AlertCircle className="size-7" />
        </div>

        <h2 className="mt-5 text-lg font-black uppercase text-[#171717]">
          Dashboard tidak dapat dimuat
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#525252]">
          {error instanceof Error
            ? error.message
            : "Periksa koneksi backend dan hak akses akun administrator."}
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-none border border-[#171717] bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00]"
        >
          Muat Ulang Dashboard
          <ArrowRight className="size-4" />
        </button>

        <p className="mt-4 text-[11px] text-[#737373]">
          Pastikan akun yang digunakan memiliki role ADMIN.
        </p>
      </section>
    );
  }

  const statistik = dashboard.summary;

  const rawDonut = pesananDonutQuery.data?.data;
  const daftarPesananDonut = Array.isArray(rawDonut)
    ? rawDonut
    : Array.isArray(rawDonut?.orders)
      ? rawDonut.orders
      : [];

  return (
    <div className="space-y-6">
      {/* Header Judul + Filter Periode */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              Dashboard Admin
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#525252] sm:text-sm">
            Ringkasan performa toko, penjualan, pesanan, dan operasional
            ZUGOCAM.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isFetching ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#737373]">
              <LoaderCircle className="size-3.5 animate-spin" />
              Memperbarui...
            </span>
          ) : null}

          <label className="flex items-center gap-2 rounded-none border border-[#171717] bg-white px-3 py-2 text-xs font-bold text-[#171717] shadow-[2px_2px_0px_0px_#171717]">
            <Calendar className="size-3.5 text-[#525252]" />
            <span>Periode:</span>
            <select
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value as PeriodeDashboard)
              }
              className="bg-transparent font-black uppercase text-[#171717] focus:outline-none"
            >
              <option value="7d">7 Hari</option>
              <option value="30d">30 Hari</option>
              <option value="90d">90 Hari</option>
              <option value="12m">12 Bulan</option>
            </select>
          </label>
        </div>
      </section>

      {/* 4 Kartu KPI Utama */}
      <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <KartuStatistik
          title="Total Pesanan"
          value={statistik.totalOrders.toLocaleString("id-ID")}
          description={`${statistik.pendingOrders} pesanan menunggu diproses`}
          icon={ShoppingCart}
          illustration="pesanan"
        />

        <KartuStatistik
          title="Total Pendapatan"
          value={formatRupiah(statistik.totalRevenue)}
          description={`Periode ${labelPeriode(period)}`}
          icon={Wallet}
          illustration="pembayaranBerhasil"
        />

        <KartuStatistik
          title="Produk Aktif"
          value={statistik.activeProducts.toLocaleString("id-ID")}
          description={`${statistik.lowStockProducts} produk stok menipis`}
          icon={Package}
          illustration="produkAsli"
        />

        <KartuStatistik
          title="Total Pelanggan"
          value={statistik.totalCustomers.toLocaleString("id-ID")}
          description="Akun pelanggan terdaftar"
          icon={Users}
          illustration="profil"
        />
      </section>

      {/* Grafik Pendapatan + Donut Status Pesanan */}
      <section className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <GrafikPenjualan
          data={dashboard.sales}
          totalRevenue={statistik.totalRevenue}
        />

        <StatusPesananDonut
          orders={daftarPesananDonut}
          sedangMemuat={pesananDonutQuery.isLoading}
        />
      </section>

      {/* Pesanan Terbaru + Stok Menipis */}
      <section className="grid gap-5 lg:grid-cols-2">
        <TabelPesananTerbaru data={dashboard.recentOrders} />

        <TabelStokMenipis
          products={produkAdminQuery.data?.data ?? []}
          sedangMemuat={produkAdminQuery.isLoading}
        />
      </section>
    </div>
  );
}

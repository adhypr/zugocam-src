"use client";
import { getIntlLocale } from "@/i18n/language.store";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";
import {
  Aperture,
  ArrowRight,
  Bell,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Headphones,
  Heart,
  MapPin,
  Package,
  Star,
  Truck,
} from "lucide-react";

import type { Pesanan } from "@/features/pesanan/pesanan.types";
import { formatRupiah } from "@/lib/format-rupiah";

import { AksiBarisPesanan } from "./aksi-baris-pesanan";

export interface AktivitasAkunItem {
  readonly id: string;
  readonly jenis: "pesanan" | "pengiriman" | "ulasan" | "promo";
  readonly teks: string;
  readonly waktu: string;
  readonly href: string;
}

interface TabDashboardAkunProps {
  readonly namaPengguna: string;
  readonly pesananList: Pesanan[];
  readonly totalPesanan: number;
  readonly jumlahFavorit: number;
  readonly aktivitas: AktivitasAkunItem[];
}

function formatTanggalPendek(iso: string): string {
  const tgl = new Date(iso);
  if (Number.isNaN(tgl.getTime())) return "-";
  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(tgl);
}

export function getBadgeStatusPesanan(status: string): {
  bayarLabel: string;
  bayarClass: string;
  pesananLabel: string;
  pesananClass: string;
} {
  switch (status) {
    case "PAID":
    case "PROCESSING":
    case "READY_TO_SHIP":
      return {
        bayarLabel: "Lunas",
        bayarClass: "bg-[#DCFCE7] text-[#15803D]",
        pesananLabel: "Diproses",
        pesananClass: "bg-[#FFD400] text-[#171717]",
      };
    case "SHIPPED":
      return {
        bayarLabel: "Lunas",
        bayarClass: "bg-[#DCFCE7] text-[#15803D]",
        pesananLabel: "Dikirim",
        pesananClass: "bg-[#DBEAFE] text-[#1D4ED8]",
      };
    case "COMPLETED":
    case "DELIVERED":
      return {
        bayarLabel: "Lunas",
        bayarClass: "bg-[#DCFCE7] text-[#15803D]",
        pesananLabel: "Selesai",
        pesananClass: "bg-[#F3F4F6] text-[#374151]",
      };
    case "CANCELLED":
    case "EXPIRED":
    case "REFUNDED":
      return {
        bayarLabel: "Batal",
        bayarClass: "bg-[#FEE2E2] text-[#B91C1C]",
        pesananLabel: "Dibatalkan",
        pesananClass: "bg-[#FEE2E2] text-[#B91C1C]",
      };
    default:
      return {
        bayarLabel: "Menunggu",
        bayarClass: "bg-[#FEF9C3] text-[#854D0E]",
        pesananLabel: "Menunggu Bayar",
        pesananClass: "bg-[#FEF9C3] text-[#854D0E]",
      };
  }
}

export function TabDashboardAkun({
  namaPengguna,
  pesananList,
  totalPesanan,
  jumlahFavorit,
  aktivitas,
}: TabDashboardAkunProps) {
  const { t } = useBahasa();

  const statusSelesaiSet = new Set(["COMPLETED", "DELIVERED"]);
  const statusBatalSet = new Set(["CANCELLED", "EXPIRED", "REFUNDED"]);

  const pesananSelesai = pesananList.filter((item) =>
    statusSelesaiSet.has(item.status),
  ).length;
  const pesananAktif = pesananList.filter(
    (item) =>
      !statusSelesaiSet.has(item.status) && !statusBatalSet.has(item.status),
  ).length;

  const pesananTerbaru = pesananList.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Header Judul */}
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            <T>{"Dashboard Akun"}</T>
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          <T>
            {
              "Selamat datang kembali di ZUGOCAM. Kelola pesanan, koleksi favorit, dan informasi akun Anda."
            }
          </T>
        </p>
      </div>

      {/* Hero Welcome Banner dengan Aksen Diagonal Kuning */}
      <section className="relative overflow-hidden rounded-none border border-[#E5E7EB] bg-[#F4F5F7] px-6 py-6">
        {/* Aksen kuning sisi kiri */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 bottom-0 top-0 w-44 -skew-x-12 bg-[#FFD400]"
        />
        {/* Aksen kuning sisi kanan */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 bottom-0 top-0 hidden w-32 -skew-x-12 bg-[#FFD400] sm:block"
        />

        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {/* Emblem Kamera Pro ZUGOCAM */}
          <div className="flex size-20 shrink-0 items-center justify-center rounded-none border-2 border-[#171717] bg-[#171717] text-[#FFD400]">
            <div className="relative flex items-center justify-center">
              <Camera className="size-10 stroke-[1.8]" />
              <Aperture className="absolute -bottom-2 -right-2 size-5 rounded-none bg-[#FFD400] p-0.5 text-[#171717]" />
            </div>
          </div>

          <div className="max-w-xl sm:pl-4">
            <h2 className="flex flex-wrap items-center gap-2 text-xl font-black text-[#171717] sm:text-2xl">
              <span>
                <T>{"Halo,"}</T>
              </span>
              <span className="bg-[#FFD400] px-2.5 py-0.5 text-[#171717]">
                {namaPengguna}!
              </span>
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#404040] sm:text-sm">
              <T>
                {
                  "Kelola akun, pantau pesanan, atur alamat, dan nikmati pengalaman belanja kamera & perlengkapan fotografi terbaik di ZUGOCAM."
                }
              </T>
            </p>
          </div>
        </div>
      </section>

      {/* 4 Kartu Statistik */}
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/akun/pesanan-saya"
          className="flex items-center justify-between gap-3 rounded-none border border-[#171717] bg-white p-4 text-left shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#171717]"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <Package className="size-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold text-[#525252]">
                <T>{"Total Pesanan"}</T>
              </p>
              <p className="mt-0.5 text-2xl font-black leading-none text-[#171717]">
                {totalPesanan}
              </p>
            </div>
          </div>
          <ChevronRight className="size-4 text-[#737373]" />
        </Link>

        <Link
          href="/akun/pesanan-saya"
          className="flex items-center justify-between gap-3 rounded-none border border-[#171717] bg-white p-4 text-left shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#171717]"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <Clock className="size-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold text-[#525252]">
                <T>{"Pesanan Aktif"}</T>
              </p>
              <p className="mt-0.5 text-2xl font-black leading-none text-[#171717]">
                {pesananAktif}
              </p>
            </div>
          </div>
          <ChevronRight className="size-4 text-[#737373]" />
        </Link>

        <Link
          href="/akun/pesanan-saya"
          className="flex items-center justify-between gap-3 rounded-none border border-[#171717] bg-white p-4 text-left shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#171717]"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <CheckCircle2 className="size-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold text-[#525252]">
                <T>{"Pesanan Selesai"}</T>
              </p>
              <p className="mt-0.5 text-2xl font-black leading-none text-[#171717]">
                {pesananSelesai}
              </p>
            </div>
          </div>
          <ChevronRight className="size-4 text-[#737373]" />
        </Link>

        <Link
          href="/wishlist"
          className="flex items-center justify-between gap-3 rounded-none border border-[#171717] bg-white p-4 text-left shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_0px_#171717]"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <Heart className="size-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold text-[#525252]">
                <T>{"Total Produk Favorit"}</T>
              </p>
              <p className="mt-0.5 text-2xl font-black leading-none text-[#171717]">
                {jumlahFavorit}
              </p>
            </div>
          </div>
          <ChevronRight className="size-4 text-[#737373]" />
        </Link>
      </section>

      {/* Aksi Cepat (5 Kartu Sejajar) */}
      <section className="space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black text-[#171717]">
            <T>{"Aksi Cepat"}</T>
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Link
            href="/akun/pesanan-saya"
            className="flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-3 py-4 text-center shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFDF2] hover:shadow-[5px_5px_0px_0px_#171717]"
          >
            <Package className="size-6 stroke-[1.7] text-[#171717]" />
            <span className="text-xs font-bold text-[#171717]">
              <T>{"Lihat Pesanan"}</T>
            </span>
          </Link>

          <Link
            href="/akun/alamat-saya"
            className="flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-3 py-4 text-center shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFDF2] hover:shadow-[5px_5px_0px_0px_#171717]"
          >
            <MapPin className="size-6 stroke-[1.7] text-[#171717]" />
            <span className="text-xs font-bold text-[#171717]">
              <T>{"Kelola Alamat"}</T>
            </span>
          </Link>

          <Link
            href="/wishlist"
            className="flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-3 py-4 text-center shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFDF2] hover:shadow-[5px_5px_0px_0px_#171717]"
          >
            <Heart className="size-6 stroke-[1.7] text-[#171717]" />
            <span className="text-xs font-bold text-[#171717]">Wishlist</span>
          </Link>

          <Link
            href="/akun/review-saya"
            className="flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-3 py-4 text-center shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFDF2] hover:shadow-[5px_5px_0px_0px_#171717]"
          >
            <Star className="size-6 stroke-[1.7] text-[#171717]" />
            <span className="text-xs font-bold text-[#171717]">
              <T>{"Review Saya"}</T>
            </span>
          </Link>

          <Link
            href="/pusat-bantuan"
            className="col-span-2 flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-3 py-4 text-center shadow-[3px_3px_0px_0px_#171717] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFDF2] hover:shadow-[5px_5px_0px_0px_#171717] sm:col-span-1"
          >
            <Headphones className="size-6 stroke-[1.7] text-[#171717]" />
            <span className="text-xs font-bold text-[#171717]">
              <T>{"Bantuan Pelanggan"}</T>
            </span>
          </Link>
        </div>
      </section>

      {/* Pesanan Terbaru */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-sm font-black text-[#171717]">
              <T>{"Pesanan Terbaru"}</T>
            </h2>
          </div>

          <Link
            href="/akun/pesanan-saya"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#171717] hover:underline"
          >
            <span>
              <T>{"Lihat Semua Pesanan"}</T>
            </span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto rounded-none border border-[#D4D4D4] bg-white">
          {pesananTerbaru.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-xs font-bold text-[#171717]">
                <T>{"Belum ada pesanan yang tercatat"}</T>
              </p>
              <p className="mt-1 text-xs text-[#737373]">
                <T>
                  {
                    "Riwayat pesanan terbaru Anda akan tampil di tabel ini setelah melakukan checkout."
                  }
                </T>
              </p>
              <Link
                href="/produk"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00]"
              >
                <span>
                  <T>{"Mulai Belanja"}</T>
                </span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F4F5F7] text-[11px] font-black text-[#171717]">
                  <th className="px-3.5 py-2.5">
                    <T>{"No. Pesanan"}</T>
                  </th>
                  <th className="px-3.5 py-2.5">
                    <T>{"Tanggal"}</T>
                  </th>
                  <th className="px-3.5 py-2.5">
                    <T>{"Produk"}</T>
                  </th>
                  <th className="px-3.5 py-2.5">Total</th>
                  <th className="px-3.5 py-2.5 text-center">
                    <T>{"Status Pembayaran"}</T>
                  </th>
                  <th className="px-3.5 py-2.5 text-center">
                    <T>{"Status Pesanan"}</T>
                  </th>
                  <th className="px-3.5 py-2.5 text-center">
                    <T>{"Aksi"}</T>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {pesananTerbaru.map((order) => {
                  const badge = getBadgeStatusPesanan(order.status);
                  const itemPertama = order.items[0];
                  const sisaItem = Math.max(0, order.items.length - 1);

                  return (
                    <tr key={order.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-3.5 py-3 font-mono text-[11px] font-black text-[#171717]">
                        <Link
                          href={`/pesanan/${encodeURIComponent(order.orderNumber)}`}
                          title={t("Lihat Detail & Invoice Pesanan")}
                          className="underline decoration-[#FFD400] decoration-2 underline-offset-2 hover:text-[#9A7D00]"
                        >
                          #{order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-3.5 py-3 text-[#525252]">
                        {formatTanggalPendek(order.createdAt)}
                      </td>
                      <td className="px-3.5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="relative flex size-10 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB]">
                            {itemPertama?.productImageUrl ? (
                              <Image
                                src={itemPertama.productImageUrl}
                                alt={itemPertama.productName}
                                fill
                                sizes="40px"
                                unoptimized
                                className="object-contain p-0.5"
                              />
                            ) : (
                              <Camera size={16} className="text-[#C6CAD2]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-bold text-[#171717]">
                              <T>
                                {itemPertama?.productName ?? "Produk ZUGOCAM"}
                              </T>
                            </p>
                            <p className="text-[11px] text-[#737373]">
                              × {itemPertama?.quantity ?? 1}
                              <T>
                                {sisaItem > 0
                                  ? ` (+${sisaItem} produk lain)`
                                  : ""}
                              </T>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3.5 py-3 font-black text-[#171717]">
                        {formatRupiah(order.grandTotal)}
                      </td>
                      <td className="px-3.5 py-3 text-center">
                        <span
                          className={`inline-block min-w-20 px-2.5 py-1 text-[11px] font-bold ${badge.bayarClass}`}
                        >
                          {badge.bayarLabel}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 text-center">
                        <span
                          className={`inline-block min-w-20 px-2.5 py-1 text-[11px] font-bold ${badge.pesananClass}`}
                        >
                          {badge.pesananLabel}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 text-center">
                        <AksiBarisPesanan
                          orderNumber={order.orderNumber}
                          status={order.status}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Aktivitas Akun Terbaru */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-sm font-black text-[#171717]">
              <T>{"Aktivitas Akun Terbaru"}</T>
            </h2>
          </div>

          <Link
            href="/akun/notifikasi"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#171717] hover:underline"
          >
            <span>
              <T>{"Lihat Semua Aktivitas"}</T>
            </span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-[#E5E7EB] rounded-none border border-[#D4D4D4] bg-white">
          {aktivitas.slice(0, 4).map((item) => {
            const Icon =
              item.jenis === "pengiriman"
                ? Truck
                : item.jenis === "ulasan"
                  ? Star
                  : item.jenis === "promo"
                    ? Bell
                    : Package;

            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#FAFAFA]"
              >
                <div className="flex items-center gap-3">
                  <Icon className="size-4 shrink-0 text-[#404040]" />
                  <div>
                    <p className="text-xs font-semibold text-[#171717]">
                      <T>{item.teks}</T>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#737373]">
                      {item.waktu}
                    </p>
                  </div>
                </div>
                <ChevronRight className="size-4 shrink-0 text-[#737373]" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

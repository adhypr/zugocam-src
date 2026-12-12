"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { getIntlLocale } from "@/i18n/language.store";
import { useBahasa } from "@/i18n/language.store";

import { T } from "@/i18n/text";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  CreditCard,
  FileText,
  Package,
  PackageCheck,
  ReceiptText,
  ShoppingCart,
  Truck,
  XCircle,
} from "lucide-react";

import type { Pesanan } from "@/features/pesanan/pesanan.types";
import { formatRupiah } from "@/lib/format-rupiah";

interface TampilanHasilPembayaranProps {
  readonly order: Pesanan;
  readonly jenis: "berhasil" | "gagal";
  readonly labelMetode: string;
  readonly referensiPembayaran: string;
}

function formatTanggalRingkas(iso: string | null | undefined): string {
  if (!iso) return "-";
  const tanggal = new Date(iso);
  if (Number.isNaN(tanggal.getTime())) return "-";

  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(tanggal);
}

export function TampilanHasilPembayaran({
  order,
  jenis,
  labelMetode,
  referensiPembayaran,
}: TampilanHasilPembayaranProps) {
  useBahasa();

  const berhasil = jenis === "berhasil";
  const isCod = order.paymentMethod === "COD";
  const totalQty = order.items.reduce((acc, item) => acc + item.quantity, 0);
  const hrefDetailPesanan = `/pesanan/${encodeURIComponent(order.orderNumber)}`;

  return (
    <div className="space-y-6">
      {/* Banner Utama Berhasil / Gagal */}
      <section className="rounded-none border border-[#E5E7EB] bg-white px-6 py-10 text-center">
        <div className="mx-auto flex size-24 items-center justify-center">
          <IkonZugocam
            nama={berhasil ? "pembayaranBerhasil" : "pembayaranGagal"}
            ukuran={96}
          />
        </div>

        <div className="mt-5 inline-block">
          <h1
            className={`px-6 py-2 text-xl font-black uppercase tracking-wider sm:text-2xl ${
              berhasil ? "bg-[#FFD400] text-[#171717]" : "bg-red-600 text-white"
            }`}
          >
            <T>
              {berhasil
                ? isCod
                  ? "Pesanan COD Berhasil Dibuat"
                  : "Pembayaran Berhasil"
                : "Pembayaran Gagal / Dibatalkan"}
            </T>
          </h1>
        </div>

        <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#525252] sm:text-sm">
          <T>
            {berhasil
              ? isCod
                ? "Terima kasih! Pesanan Bayar di Tempat (COD) Anda telah tercatat. Siapkan pembayaran tunai saat kurir tiba di alamat tujuan."
                : "Terima kasih! Pembayaran Anda telah berhasil dikonfirmasi. Pesanan Anda sedang diproses untuk dikirim."
              : "Pesanan Anda dibatalkan atau melewati batas waktu pembayaran. Anda dapat memesan kembali produk di katalog ZUGOCAM."}
          </T>
        </p>

        {/* 5-Kolom Info Pesanan */}
        <div className="mt-8 grid grid-cols-1 divide-y divide-[#E5E7EB] border border-[#E5E7EB] text-left sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x">
          <div className="flex items-start gap-2.5 p-3.5">
            <FileText className="mt-0.5 size-4 shrink-0 text-[#525252]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#737373]">
                <T>{"Nomor Pesanan"}</T>
              </p>
              <p className="mt-0.5 truncate font-mono text-xs font-black text-[#171717]">
                {order.orderNumber}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5">
            <ReceiptText className="mt-0.5 size-4 shrink-0 text-[#525252]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#737373]">
                <T>{"Referensi Pembayaran"}</T>
              </p>
              <p className="mt-0.5 truncate font-mono text-xs font-black text-[#171717]">
                {referensiPembayaran}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5">
            <CreditCard className="mt-0.5 size-4 shrink-0 text-[#525252]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#737373]">
                <T>{"Metode Pembayaran"}</T>
              </p>
              <p className="mt-0.5 truncate text-xs font-black text-[#171717]">
                {labelMetode}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5">
            <Calendar className="mt-0.5 size-4 shrink-0 text-[#525252]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#737373]">
                <T>{"Tanggal Transaksi"}</T>
              </p>
              <p className="mt-0.5 text-xs font-black text-[#171717]">
                {formatTanggalRingkas(order.paidAt ?? order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-[#FFFDF2] p-3.5">
            <CreditCard className="mt-0.5 size-4 shrink-0 text-[#171717]" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#737373]">
                <T>{"Total Pembayaran"}</T>
              </p>
              <p className="mt-0.5 text-sm font-black text-[#171717]">
                {formatRupiah(order.grandTotal)}
              </p>
            </div>
          </div>
        </div>

        {/* 2-Kolom Ringkasan & Status */}
        <div className="mt-6 grid gap-4 text-left md:grid-cols-2">
          <div className="rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-black uppercase tracking-wide text-[#171717]">
                <T>{"Ringkasan Pesanan"}</T>
              </h2>
              <span className="text-[11px] font-bold text-[#525252]">
                {order.items.length}
                <T>{" Produk ("}</T>
                {totalQty} Item)
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {order.items.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 border border-[#E5E7EB] bg-white p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden border border-[#E5E7EB] bg-[#F9FAFB] p-1">
                      {item.productImageUrl ? (
                        <Image
                          src={item.productImageUrl}
                          alt={item.productName}
                          fill
                          sizes="48px"
                          unoptimized
                          className="object-contain p-0.5"
                        />
                      ) : (
                        <Camera size={18} className="text-[#C6CAD2]" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="line-clamp-2 text-xs font-bold leading-snug text-[#171717]">
                        {item.productName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#737373]">
                        {item.quantity} × {formatRupiah(item.unitPrice)}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-xs font-black text-[#171717]">
                    {formatRupiah(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              {order.items.length > 3 ? (
                <span className="text-[11px] font-medium text-[#737373]">
                  +{order.items.length - 3}{" "}
                  <T>{"produk lainnya"}</T>
                </span>
              ) : (
                <span />
              )}

              <Link
                href={hrefDetailPesanan}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#171717] hover:underline"
              >
                <span>
                  <T>{"Lihat Detail"}</T>
                </span>
                <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>

          <div className="rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-4">
            <h2 className="text-xs font-black uppercase tracking-wide text-[#171717]">
              <T>{"Status Pesanan"}</T>
            </h2>
            <div className="mt-3">
              {berhasil ? (
                <div className="inline-flex items-center gap-1.5 bg-emerald-100 px-3 py-1.5 text-xs font-black text-emerald-800">
                  <CheckCircle2 className="size-4" />
                  <span>
                    <T>
                      {isCod
                        ? "Pesanan COD Dikonfirmasi"
                        : "Pembayaran Dikonfirmasi"}
                    </T>
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 bg-red-100 px-3 py-1.5 text-xs font-black text-red-700">
                  <XCircle className="size-4" />
                  <span>
                    <T>{"Pesanan Dibatalkan / Kedaluwarsa"}</T>
                  </span>
                </div>
              )}
              <p className="mt-2 text-xs text-[#525252]">
                <T>
                  {berhasil
                    ? "Pesanan sedang diproses oleh tim gudang ZUGOCAM untuk pengemasan aman."
                    : "Stok produk telah dikembalikan. Silakan buat pesanan baru jika masih membutuhkan produk ini."}
                </T>
              </p>
            </div>
          </div>
        </div>

        {/* 2 Tombol CTA Utama */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={hrefDetailPesanan}
            className="inline-flex h-11 min-w-48 items-center justify-center gap-2 rounded-none bg-[#FFD400] px-6 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#E5BE00]"
          >
            <FileText className="size-4" />
            <span>
              <T>{"Lihat Pesanan"}</T>
            </span>
            <ArrowRight className="size-4" />
          </Link>

          <Link
            href="/produk"
            className="inline-flex h-11 min-w-48 items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-6 text-xs font-black uppercase tracking-wider text-[#171717] transition hover:bg-[#F9FAFB]"
          >
            <ShoppingCart className="size-4" />
            <span>
              <T>{"Lanjutkan Belanja"}</T>
            </span>
          </Link>
        </div>
      </section>

      {/* Langkah Selanjutnya (4-Step Tracker seperti Panel 4 Mockup) */}
      {berhasil && (
        <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-xs font-black uppercase tracking-wider text-[#171717]">
              <T>{"Langkah Selanjutnya"}</T>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3 border border-[#E5E7EB] bg-[#FFFDF2] p-3.5">
              <Package className="mt-0.5 size-5 shrink-0 text-[#171717]" />
              <div>
                <p className="text-xs font-black text-[#171717]">
                  <T>{"1. Pesanan Diproses"}</T>
                </p>
                <p className="mt-0.5 text-[11px] text-[#525252]">
                  <T>{"Sedang disiapkan oleh tim ZUGOCAM."}</T>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border border-[#E5E7EB] bg-white p-3.5">
              <PackageCheck className="mt-0.5 size-5 shrink-0 text-[#525252]" />
              <div>
                <p className="text-xs font-black text-[#171717]">
                  <T>{"2. Dikemas"}</T>
                </p>
                <p className="mt-0.5 text-[11px] text-[#525252]">
                  <T>{"Produk dikemas aman dengan pelindung ekstra."}</T>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border border-[#E5E7EB] bg-white p-3.5">
              <Truck className="mt-0.5 size-5 shrink-0 text-[#525252]" />
              <div>
                <p className="text-xs font-black text-[#171717]">
                  <T>{"3. Dikirim"}</T>
                </p>
                <p className="mt-0.5 text-[11px] text-[#525252]">
                  <T>{"Pesanan dikirim ke alamat tujuan Anda."}</T>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border border-[#E5E7EB] bg-white p-3.5">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#525252]" />
              <div>
                <p className="text-xs font-black text-[#171717]">
                  <T>{"4. Selesai"}</T>
                </p>
                <p className="mt-0.5 text-[11px] text-[#525252]">
                  <T>{"Pesanan diterima dengan baik."}</T>
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

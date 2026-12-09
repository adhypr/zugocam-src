"use client";
import { getIntlLocale } from "@/i18n/language.store";
import { useBahasa } from "@/i18n/language.store";

import { T } from "@/i18n/text";

import Link from "next/link";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";

import { StatusPembayaran } from "./status-pembayaran";

import type { PaymentStatus } from "../../features/pembayaran/pembayaran.types";

interface HasilPembayaranProps {
  readonly orderNumber: string;
  readonly status: PaymentStatus;
  readonly amount: string | number;
  readonly paymentMethod?: string | null;
  readonly paidAt?: string | null;
  readonly onRetry?: () => void;
  readonly isRetrying?: boolean;
}

type PaymentPresentation = {
  readonly berhasil: boolean;
  readonly menunggu: boolean;
  readonly dapatMengulang: boolean;
  readonly icon: LucideIcon;
  readonly judul: string;
  readonly deskripsi: string;
  readonly iconContainerClass: string;
};

const PRESENTASI_GAGAL: PaymentPresentation = {
  berhasil: false,
  menunggu: false,
  dapatMengulang: false,
  icon: ReceiptText,
  judul: "Pembayaran belum berhasil",
  deskripsi:
    "Pesanan belum berhasil dibayar. Kamu dapat mencoba proses pembayaran kembali apabila pesanan masih dapat dibayar.",
  iconContainerClass: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800",
};

const PRESENTASI_BERHASIL: PaymentPresentation = {
  berhasil: true,
  menunggu: false,
  dapatMengulang: false,
  icon: CheckCircle2,
  judul: "Pembayaran berhasil!",
  deskripsi:
    "Terima kasih telah berbelanja di ZUGOCAM. Pembayaran pesananmu sudah dikonfirmasi.",
  iconContainerClass: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950",
};

const PRESENTASI_MENUNGGU: PaymentPresentation = {
  berhasil: false,
  menunggu: true,
  dapatMengulang: false,
  icon: Clock3,
  judul: "Pembayaran sedang diproses",
  deskripsi:
    "Kami belum menerima konfirmasi pembayaran. Silakan tunggu pembaruan status dari sistem.",
  iconContainerClass: "bg-amber-100 text-amber-600 dark:bg-amber-950",
};

const PRESENTASI_DIKEMBALIKAN: PaymentPresentation = {
  berhasil: false,
  menunggu: false,
  dapatMengulang: false,
  icon: ReceiptText,
  judul: "Dana telah dikembalikan",
  deskripsi:
    "Dana transaksi telah tercatat sebagai pengembalian. Periksa metode pembayaran yang digunakan.",
  iconContainerClass: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800",
};

const formatRupiah = (nilai: string | number): string => {
  const angka = Number(nilai);

  return new Intl.NumberFormat(getIntlLocale(), {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(angka) ? angka : 0);
};

const formatTanggal = (tanggal: string): string => {
  const waktu = new Date(tanggal);

  if (!Number.isFinite(waktu.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(getIntlLocale(), {
    dateStyle: "long",
    timeStyle: "short",
  }).format(waktu);
};

const getPaymentPresentation = (status: PaymentStatus): PaymentPresentation => {
  switch (status) {
    case "PAID":
      return PRESENTASI_BERHASIL;

    case "PENDING":
      return PRESENTASI_MENUNGGU;

    case "REFUNDED":
      return PRESENTASI_DIKEMBALIKAN;

    case "FAILED":
    case "EXPIRED":
      return {
        ...PRESENTASI_GAGAL,
        dapatMengulang: true,
      };

    default:
      return PRESENTASI_GAGAL;
  }
};

export function HasilPembayaran({
  orderNumber,
  status,
  amount,
  paymentMethod,
  paidAt,
  onRetry,
  isRetrying = false,
}: HasilPembayaranProps) {
  useBahasa();

  const presentation = getPaymentPresentation(status);

  const Icon = presentation.icon;

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-neutral-50 px-4 py-12 dark:bg-neutral-950">
      <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <div className="px-6 pb-7 pt-10 text-center sm:px-10">
          <div
            className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${presentation.iconContainerClass}`}
          >
            <Icon className="h-10 w-10" />
          </div>

          <h1 className="mt-6 text-2xl font-black text-neutral-900 dark:text-white sm:text-3xl">
            <T>{presentation.judul}</T>
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-neutral-500">
            <T>{presentation.deskripsi}</T>
          </p>
        </div>

        <div className="px-6 pb-6 sm:px-10">
          <StatusPembayaran status={status} />

          <div className="mt-6 rounded-xl border border-neutral-200 bg-neutral-50 p-5 dark:border-neutral-800 dark:bg-neutral-950">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white">
              <ReceiptText className="h-4 w-4 text-amber-500" />
              <T>{"Rincian Transaksi"}</T>
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="text-neutral-500">
                  <T>{"Nomor Pesanan"}</T>
                </span>

                <span className="max-w-[60%] break-all text-right font-mono font-semibold text-neutral-900 dark:text-white">
                  {orderNumber}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-neutral-500">
                  <T>{"Metode Pembayaran"}</T>
                </span>

                <span className="font-semibold text-neutral-900 dark:text-white">
                  {paymentMethod || "Midtrans"}
                </span>
              </div>

              {paidAt && (
                <div className="flex items-start justify-between gap-4">
                  <span className="text-neutral-500">
                    <T>{"Waktu Pembayaran"}</T>
                  </span>

                  <span className="text-right font-medium text-neutral-900 dark:text-white">
                    {formatTanggal(paidAt)}
                  </span>
                </div>
              )}

              <div className="border-t border-dashed border-neutral-300 pt-4 dark:border-neutral-700">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                    <T>{"Total Transaksi"}</T>
                  </span>

                  <span className="text-xl font-black text-neutral-900 dark:text-white">
                    {formatRupiah(amount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            {presentation.dapatMengulang && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                disabled={isRetrying}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-neutral-950 transition hover:bg-amber-300 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRetrying ? "animate-spin" : ""}`}
                />
                <T>{"Coba Bayar Kembali"}</T>
              </button>
            )}

            {presentation.berhasil && (
              <Link
                href="/pesanan"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-neutral-800 dark:bg-amber-400 dark:text-neutral-950 dark:hover:bg-amber-300"
              >
                <ShoppingBag className="h-4 w-4" />
                <T>{"Lihat Pesanan"}</T>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-300 px-5 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              <ArrowLeft className="h-4 w-4" />
              <T>{"Kembali ke Beranda"}</T>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HasilPembayaran;

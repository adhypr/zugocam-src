"use client";
import { T } from "@/i18n/text";

import type { StatusPesanan as JenisStatusPesanan } from "@/features/pesanan/pesanan.types";

// Informasi visual setiap status pesanan.
const KONFIGURASI_STATUS: Record<
  JenisStatusPesanan,
  {
    label: string;
    className: string;
  }
> = {
  PENDING: {
    label: "Menunggu pembayaran",
    className: "bg-amber-100 text-amber-800",
  },

  PENDING_PAYMENT: {
    label: "Menunggu pembayaran",
    className: "bg-amber-100 text-amber-800",
  },

  PAID: {
    label: "Sudah dibayar",
    className: "bg-green-100 text-green-800",
  },

  PROCESSING: {
    label: "Sedang diproses",
    className: "bg-blue-100 text-blue-800",
  },

  READY_TO_SHIP: {
    label: "Siap dikirim",
    className: "bg-indigo-100 text-indigo-800",
  },

  SHIPPED: {
    label: "Dalam pengiriman",
    className: "bg-sky-100 text-sky-800",
  },

  DELIVERED: {
    label: "Sudah diterima",
    className: "bg-green-100 text-green-800",
  },

  COMPLETED: {
    label: "Selesai",
    className: "bg-green-100 text-green-800",
  },

  CANCELLED: {
    label: "Dibatalkan",
    className: "bg-red-100 text-red-800",
  },

  EXPIRED: {
    label: "Kedaluwarsa",
    className: "bg-neutral-200 text-neutral-700",
  },

  REFUNDED: {
    label: "Dana dikembalikan",
    className: "bg-purple-100 text-purple-800",
  },
};

// Properti badge status pesanan.
interface StatusPesananProps {
  readonly status: JenisStatusPesanan;
}

// Badge status pesanan.
export function StatusPesanan({ status }: StatusPesananProps) {
  const konfigurasi = KONFIGURASI_STATUS[status] ?? {
    label: status,
    className: "bg-neutral-100 text-neutral-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-none px-3 py-1.5 text-[10px] font-bold uppercase ${konfigurasi.className}`}
    >
      <T>{konfigurasi.label}</T>
    </span>
  );
}

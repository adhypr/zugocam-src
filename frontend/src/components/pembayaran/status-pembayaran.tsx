"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";

import type { NamaIkonZugocam } from "@/components/ui/ikon-zugocam";

import type { PaymentStatus } from "../../features/pembayaran/pembayaran.types";

interface StatusPembayaranProps {
  readonly status: PaymentStatus;
  readonly className?: string;
}

interface StatusPresentation {
  readonly label: string;
  readonly description: string;
  readonly className: string;
  readonly icon: NamaIkonZugocam;
}

const STATUS_PRESENTATION: Record<PaymentStatus, StatusPresentation> = {
  PENDING: {
    label: "Menunggu Pembayaran",
    description: "Pembayaran belum dikonfirmasi oleh penyedia pembayaran.",
    className:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300",
    icon: "pembayaranMenunggu",
  },

  PAID: {
    label: "Pembayaran Berhasil",
    description: "Pembayaran telah dikonfirmasi oleh sistem.",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300",
    icon: "pembayaranBerhasil",
  },

  FAILED: {
    label: "Pembayaran Gagal",
    description: "Transaksi pembayaran tidak berhasil diselesaikan.",
    className:
      "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300",
    icon: "pembayaranGagal",
  },

  EXPIRED: {
    label: "Pembayaran Kedaluwarsa",
    description: "Batas waktu pembayaran telah berakhir.",
    className:
      "border-neutral-200 bg-neutral-100 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
    icon: "pembayaranMenunggu",
  },

  REFUNDED: {
    label: "Pembayaran Dikembalikan",
    description: "Transaksi telah tercatat sebagai pengembalian dana.",
    className:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300",
    icon: "retur",
  },
};

export function StatusPembayaran({ status, className }: StatusPembayaranProps) {
  const informasi = STATUS_PRESENTATION[status];

  return (
    <output
      aria-live="polite"
      aria-atomic="true"
      className={`flex items-start gap-3 rounded-xl border p-4 ${informasi.className} ${className ?? ""}`}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-current/10">
        <IkonZugocam nama={informasi.icon} ukuran={48} />
      </div>

      <div className="min-w-0">
        <p className="font-bold">
          <T>{informasi.label}</T>
        </p>

        <p className="mt-1 text-sm opacity-80">
          <T>{informasi.description}</T>
        </p>
      </div>
    </output>
  );
}

export default StatusPembayaran;

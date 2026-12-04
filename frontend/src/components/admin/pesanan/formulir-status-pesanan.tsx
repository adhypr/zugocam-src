"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  LoaderCircle,
  Save,
} from "lucide-react";

import type {
  StatusPesananAdmin,
} from "./tabel-pesanan";

// Pilihan status pesanan.
const PILIHAN_STATUS: {
  value: StatusPesananAdmin;
  label: string;
}[] = [
  {
    value: "PENDING_PAYMENT",
    label: "Menunggu pembayaran",
  },
  {
    value: "PAID",
    label: "Dibayar",
  },
  {
    value: "PROCESSING",
    label: "Diproses",
  },
  {
    value: "READY_TO_SHIP",
    label: "Siap dikirim",
  },
  {
    value: "SHIPPED",
    label: "Dikirim",
  },
  {
    value: "DELIVERED",
    label: "Selesai",
  },
  {
    value: "CANCELLED",
    label: "Dibatalkan",
  },
  {
    value: "EXPIRED",
    label: "Kedaluwarsa",
  },
  {
    value: "REFUNDED",
    label: "Direfund",
  },
];

// Properti formulir status.
interface FormulirStatusPesananProps {
  readonly orderNumber: string;
  readonly currentStatus: StatusPesananAdmin;
  readonly isSubmitting?: boolean;
  readonly onSubmit: (
    status: StatusPesananAdmin,
  ) => Promise<void> | void;
  readonly onCancel: () => void;
}

// Formulir perubahan status.
export function FormulirStatusPesanan({
  orderNumber,
  currentStatus,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: FormulirStatusPesananProps) {
  const [status, setStatus] =
    useState<StatusPesananAdmin>(currentStatus);

  // Memperbarui nilai ketika pesanan yang dipilih berubah.
  useEffect(() => {
    setStatus(currentStatus);
  }, [currentStatus, orderNumber]);

  // Menyimpan perubahan status.
  async function simpan(): Promise<void> {
    if (status === currentStatus) {
      onCancel();
      return;
    }

    await onSubmit(status);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void simpan();
      }}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-yellow-800">
          Manajemen pesanan
        </p>

        <h2 className="mt-1 text-lg font-extrabold text-neutral-950">
          Ubah status pesanan
        </h2>

        <p className="mt-1 break-all text-xs text-neutral-500">
          {orderNumber}
        </p>
      </div>

      <label className="block space-y-2">
        <span className="text-xs font-semibold text-neutral-700">
          Status pesanan
        </span>

        <select
          value={status}
          onChange={(event) => {
            setStatus(
              event.target.value as StatusPesananAdmin,
            );
          }}
          disabled={isSubmitting}
          className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
        >
          {PILIHAN_STATUS.map((pilihan) => (
            <option
              key={pilihan.value}
              value={pilihan.value}
            >
              {pilihan.label}
            </option>
          ))}
        </select>
      </label>

      <p className="rounded-xl bg-amber-50 p-3 text-[11px] leading-5 text-amber-800">
        Perubahan status dapat memengaruhi proses pembayaran,
        pengiriman, dan pembatalan. Pastikan perubahan
        sesuai dengan kondisi transaksi sebenarnya.
      </p>

      <div className="flex justify-end gap-2 border-t border-neutral-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-bold text-neutral-600 hover:bg-neutral-100"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            status === currentStatus
          }
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="size-4" />
              Simpan status
            </>
          )}
        </button>
      </div>
    </form>
  );
}

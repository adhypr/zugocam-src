"use client";

import Link from "next/link";

import {
  CalendarDays,
  Eye,
  RefreshCw,
} from "lucide-react";

// Status pesanan yang mengikuti enum transaksi.
export type StatusPesananAdmin =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "READY_TO_SHIP"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED";

// Data tabel pesanan admin.
export interface PesananAdmin {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  grandTotal: string | number;
  status: StatusPesananAdmin;
  createdAt: string;
}

// Properti tabel pesanan.
interface TabelPesananProps {
  readonly items: readonly PesananAdmin[];
  readonly isLoading?: boolean;
  readonly onChangeStatus: (pesanan: PesananAdmin) => void;
  readonly onRefresh?: () => void;
}

// Label status pesanan.
function labelStatus(
  status: StatusPesananAdmin,
): string {
  const labels: Record<StatusPesananAdmin, string> = {
    PENDING_PAYMENT: "Menunggu pembayaran",
    PAID: "Dibayar",
    PROCESSING: "Diproses",
    READY_TO_SHIP: "Siap dikirim",
    SHIPPED: "Dikirim",
    DELIVERED: "Selesai",
    CANCELLED: "Dibatalkan",
    EXPIRED: "Kedaluwarsa",
    REFUNDED: "Direfund",
  };

  return labels[status];
}

// Warna status.
function warnaStatus(
  status: StatusPesananAdmin,
): string {
  switch (status) {
    case "PAID":
    case "DELIVERED":
      return "bg-green-100 text-green-800";

    case "PROCESSING":
    case "READY_TO_SHIP":
      return "bg-blue-100 text-blue-800";

    case "SHIPPED":
      return "bg-sky-100 text-sky-800";

    case "PENDING_PAYMENT":
      return "bg-amber-100 text-amber-800";

    case "CANCELLED":
    case "EXPIRED":
      return "bg-red-100 text-red-700";

    case "REFUNDED":
      return "bg-purple-100 text-purple-800";
  }
}

// Format nominal Rupiah.
function formatRupiah(
  nilai: string | number,
): string {
  const angka = Number(nilai);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(angka) ? angka : 0);
}

// Format tanggal pesanan.
function formatTanggal(
  tanggal: string,
): string {
  const nilaiTanggal = new Date(tanggal);

  if (Number.isNaN(nilaiTanggal.getTime())) {
    return "Tidak tersedia";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(nilaiTanggal);
}

// Tabel administrasi pesanan.
export function TabelPesanan({
  items,
  isLoading = false,
  onChangeStatus,
  onRefresh,
}: TabelPesananProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse rounded-xl bg-neutral-100"
          />
        ))}
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-extrabold text-neutral-950">
            Daftar pesanan
          </h2>

          <p className="mt-1 text-[11px] text-neutral-400">
            {items.length} pesanan ditampilkan
          </p>
        </div>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Muat ulang pesanan"
            className="flex size-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 hover:bg-neutral-100"
          >
            <RefreshCw className="size-4" />
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <CalendarDays className="mx-auto size-9 text-neutral-300" />

          <p className="mt-4 text-sm font-bold text-neutral-800">
            Belum ada pesanan
          </p>

          <p className="mt-1 text-xs text-neutral-400">
            Pesanan yang masuk akan tampil di sini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-237.5 text-left">
            <thead>
              <tr className="bg-neutral-50 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                <th className="px-5 py-4">Nomor pesanan</th>
                <th className="px-5 py-4">Pelanggan</th>
                <th className="px-5 py-4">Tanggal</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100">
              {items.map((pesanan) => (
                <tr
                  key={pesanan.id}
                  className="hover:bg-neutral-50"
                >
                  <td className="px-5 py-4">
                    <p className="text-xs font-extrabold text-neutral-900">
                      {pesanan.orderNumber}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-xs font-bold text-neutral-800">
                      {pesanan.customerName}
                    </p>

                    <p className="mt-1 text-[10px] text-neutral-400">
                      {pesanan.customerEmail}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-xs text-neutral-500">
                    {formatTanggal(pesanan.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-xs font-bold tabular-nums text-neutral-900">
                    {formatRupiah(pesanan.grandTotal)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${warnaStatus(pesanan.status)}`}
                    >
                      {labelStatus(pesanan.status)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/admin/pesanan/${encodeURIComponent(pesanan.orderNumber)}`}
                        title="Lihat detail"
                        aria-label={`Lihat pesanan ${pesanan.orderNumber}`}
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        <Eye className="size-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onChangeStatus(pesanan)}
                        aria-label={`Ubah status pesanan ${pesanan.orderNumber}`}
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-yellow-100 hover:text-yellow-800"
                      >
                        <RefreshCw className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

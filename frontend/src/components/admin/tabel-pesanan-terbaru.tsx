"use client";

import Link from "next/link";

import {
  ArrowRight,
  ClipboardList,
} from "lucide-react";

import type {
  PesananTerbaru,
  StatusPesanan,
} from "@/features/dashboard/dashboard.types";

// Properti tabel pesanan terbaru.
interface TabelPesananTerbaruProps {
  readonly data: readonly PesananTerbaru[];
}

// Label status pesanan.
function labelStatus(
  status: StatusPesanan,
): string {
  const label: Record<
    StatusPesanan,
    string
  > = {
    PENDING_PAYMENT: "Menunggu pembayaran",
    PAID: "Dibayar",
    PROCESSING: "Diproses",
    READY_TO_SHIP: "Siap dikirim",
    SHIPPED: "Dikirim",
    DELIVERED: "Selesai",
    CANCELLED: "Dibatalkan",
    EXPIRED: "Kedaluwarsa",
    REFUNDED: "Dikembalikan",
  };

  return label[status];
}

// Warna badge berdasarkan status.
function warnaStatus(
  status: StatusPesanan,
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

    default:
      return "bg-neutral-100 text-neutral-700";
  }
}

// Format uang.
function formatRupiah(
  nilai: string,
): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(nilai));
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
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(nilaiTanggal);
}

// Tabel daftar pesanan terbaru.
export function TabelPesananTerbaru({
  data,
}: TabelPesananTerbaruProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-5 py-5">
        <div>
          <h2 className="text-base font-extrabold text-neutral-950">
            Pesanan terbaru
          </h2>

          <p className="mt-1 text-xs text-neutral-500">
            Aktivitas transaksi terkini.
          </p>
        </div>

        <Link
          href="/admin/pesanan"
          className="inline-flex items-center gap-2 text-xs font-bold text-neutral-600 transition hover:text-yellow-800"
        >
          Lihat semua
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {data.length === 0 ? (
        <div className="px-5 py-14 text-center">
          <ClipboardList className="mx-auto size-8 text-neutral-300" />

          <p className="mt-3 text-sm font-bold text-neutral-800">
            Belum ada pesanan
          </p>

          <p className="mt-1 text-xs text-neutral-400">
            Pesanan yang masuk akan ditampilkan di sini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 border-collapse text-left">
            <thead>
              <tr className="bg-neutral-50 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                <th className="px-5 py-3">
                  Nomor pesanan
                </th>

                <th className="px-5 py-3">
                  Pelanggan
                </th>

                <th className="px-5 py-3">
                  Tanggal
                </th>

                <th className="px-5 py-3">
                  Total
                </th>

                <th className="px-5 py-3">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100">
              {data.map((item) => (
                <tr
                  key={item.id}
                  className="transition hover:bg-neutral-50"
                >
                  <td className="px-5 py-4">
                    <Link
                      href="/admin/pesanan"
                      className="text-xs font-bold text-neutral-900 transition hover:text-yellow-800"
                    >
                      {item.orderNumber}
                    </Link>
                  </td>

                  <td className="px-5 py-4">
                    <p className="max-w-44 truncate text-xs font-semibold text-neutral-800">
                      {item.customerName}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-xs text-neutral-500">
                    {formatTanggal(item.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-xs font-bold tabular-nums text-neutral-900">
                    {formatRupiah(item.grandTotal)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${warnaStatus(item.status)}`}
                    >
                      {labelStatus(item.status)}
                    </span>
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

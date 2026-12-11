"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type {
  PesananTerbaru,
  StatusPesanan,
} from "@/features/dashboard/dashboard.types";

interface TabelPesananTerbaruProps {
  readonly data: readonly PesananTerbaru[];
}

function labelStatus(status: StatusPesanan): string {
  const label: Record<StatusPesanan, string> = {
    PENDING: "Menunggu",
    PENDING_PAYMENT: "Menunggu Bayar",
    PAID: "Dibayar",
    PROCESSING: "Diproses",
    READY_TO_SHIP: "Siap Dikirim",
    SHIPPED: "Dikirim",
    DELIVERED: "Terkirim",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
    EXPIRED: "Kedaluwarsa",
    REFUNDED: "Dikembalikan",
  };

  return label[status];
}

function warnaStatus(status: StatusPesanan): string {
  switch (status) {
    case "PAID":
    case "DELIVERED":
    case "COMPLETED":
      return "bg-emerald-100 text-emerald-800";

    case "PROCESSING":
    case "READY_TO_SHIP":
      return "bg-[#FFD400] text-[#171717]";

    case "SHIPPED":
      return "bg-sky-100 text-sky-800";

    case "PENDING":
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

function formatRupiah(nilai: string): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(nilai));
}

export function TabelPesananTerbaru({ data }: TabelPesananTerbaruProps) {
  return (
    <section className="overflow-hidden rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            Pesanan Terbaru
          </h2>
        </div>

        <Link
          href="/admin/pesanan"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#171717] hover:underline"
        >
          <span>Lihat Semua Pesanan</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {data.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <IkonZugocam nama="pesanan" ukuran={96} className="mx-auto" />
          <p className="mt-3 text-xs font-black uppercase text-[#171717]">
            Belum Ada Pesanan
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            Pesanan yang masuk akan ditampilkan di sini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[10px] font-black uppercase tracking-wider text-[#525252]">
                <th className="px-5 py-3">No. Pesanan</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E7EB]">
              {data.map((item) => (
                <tr key={item.id} className="transition hover:bg-[#FAFAFA]">
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/pesanan?search=${encodeURIComponent(item.orderNumber)}`}
                      className="font-mono font-black text-[#171717] underline decoration-[#FFD400] decoration-2 underline-offset-2"
                    >
                      #{item.orderNumber}
                    </Link>
                  </td>

                  <td className="px-4 py-3">
                    <p className="max-w-40 truncate font-semibold text-[#404040]">
                      {item.customerName}
                    </p>
                  </td>

                  <td className="px-4 py-3 font-black tabular-nums text-[#171717]">
                    {formatRupiah(item.grandTotal)}
                  </td>

                  <td className="px-5 py-3 text-right">
                    <span
                      className={`inline-flex whitespace-nowrap px-2.5 py-1 text-[10px] font-black uppercase ${warnaStatus(item.status)}`}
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

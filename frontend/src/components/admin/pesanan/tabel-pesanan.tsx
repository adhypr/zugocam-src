"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { Eye, RefreshCw, Truck } from "lucide-react";

import type { DataResiPengiriman } from "./formulir-status-pesanan";

export type StatusPesananAdmin =
  | "PENDING"
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "READY_TO_SHIP"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED";

export interface ShipmentPesananAdmin {
  id: string;
  courierCompany: string;
  courierType?: string | null;
  courierName: string | null;
  courierServiceName: string | null;
  waybillId: string | null;
  trackingId: string | null;
  trackingUrl: string | null;
  status: string;
}

export interface PesananAdmin {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  grandTotal: string | number;
  status: StatusPesananAdmin;
  shipping?: {
    courierCode?: string | null;
    courierName?: string | null;
    serviceCode?: string | null;
    serviceName?: string | null;
    courier?: string | null;
    service?: string | null;
  } | null;
  shipments?: ShipmentPesananAdmin[];
  createdAt: string;
}

interface TabelPesananProps {
  readonly items: readonly PesananAdmin[];
  readonly resiMap?: Readonly<Record<string, DataResiPengiriman>>;
  readonly isLoading?: boolean;
  readonly onChangeStatus: (pesanan: PesananAdmin) => void;
  readonly onRefresh?: () => void;
}

function labelStatus(status: StatusPesananAdmin): string {
  const labels: Record<StatusPesananAdmin, string> = {
    PENDING: "Belum Bayar",
    PENDING_PAYMENT: "Belum Bayar",
    PAID: "Lunas",
    PROCESSING: "Diproses",
    READY_TO_SHIP: "Siap Dikirim",
    SHIPPED: "Dikirim",
    DELIVERED: "Terkirim",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
    EXPIRED: "Kedaluwarsa",
    REFUNDED: "Direfund",
  };

  return labels[status] ?? status;
}

function warnaStatus(status: StatusPesananAdmin): string {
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
  }
}

function formatRupiah(nilai: string | number): string {
  const angka = Number(nilai);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(angka) ? angka : 0);
}

function formatTanggal(tanggal: string): string {
  const parsed = new Date(tanggal);
  if (Number.isNaN(parsed.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function TabelPesanan({
  items,
  resiMap = {},
  isLoading = false,
  onChangeStatus,
  onRefresh,
}: TabelPesananProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 rounded-none border border-[#171717] bg-white p-6">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-14 animate-pulse bg-[#F4F5F7]" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
      <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5">
        <p className="text-xs font-black uppercase tracking-wider text-[#171717]">
          Daftar Pesanan ({items.length})
        </p>

        {onRefresh ? (
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-3 text-[11px] font-bold uppercase text-[#171717] transition hover:bg-[#FFD400]"
          >
            <RefreshCw className="size-3.5" />
            <span>Muat Ulang</span>
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <IkonZugocam nama="pesanan" ukuran={96} className="mx-auto" />
          <p className="mt-3 text-sm font-black uppercase text-[#171717]">
            Belum Ada Pesanan Ditemukan
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            Pesanan yang sesuai filter pencarian akan muncul di tabel ini.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#171717] bg-[#F4F5F7] text-[10px] font-black uppercase tracking-wider text-[#525252]">
                <th className="px-5 py-3.5">No. Pesanan</th>
                <th className="px-4 py-3.5">Tanggal</th>
                <th className="px-4 py-3.5">Pelanggan</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5 text-center">Status Pesanan</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E7EB]">
              {items.map((item) => {
                const shipmentDb = item.shipments?.[0];
                const resi = shipmentDb?.waybillId
                  ? {
                      courier:
                        shipmentDb.courierName ?? shipmentDb.courierCompany,
                      trackingNumber: shipmentDb.waybillId,
                    }
                  : resiMap[item.orderNumber];
                const finalStatus =
                  item.status === "COMPLETED" ||
                  item.status === "DELIVERED" ||
                  item.status === "CANCELLED" ||
                  item.status === "EXPIRED";

                return (
                  <tr key={item.id} className="transition hover:bg-[#FAFAFA]">
                    <td className="px-5 py-3.5 font-mono font-black text-[#171717]">
                      #{item.orderNumber}
                    </td>

                    <td className="px-4 py-3.5 text-[#525252]">
                      {formatTanggal(item.createdAt)}
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#171717]">
                        {item.customerName}
                      </p>
                      <p className="text-[11px] text-[#737373]">
                        {item.customerEmail}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 font-black tabular-nums text-[#171717]">
                      {formatRupiah(item.grandTotal)}
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 text-[10px] font-black uppercase ${warnaStatus(item.status)}`}
                      >
                        {labelStatus(item.status)}
                      </span>
                      {resi ? (
                        <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#525252]">
                          <Truck className="size-3 text-[#171717]" />
                          {resi.courier}: {resi.trackingNumber}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onChangeStatus(item)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-none border px-3 text-[11px] font-black uppercase transition ${
                          finalStatus
                            ? "border-[#D4D4D4] bg-[#F9FAFB] text-[#737373] hover:border-[#171717] hover:text-[#171717]"
                            : "border-[#171717] bg-white text-[#171717] hover:bg-[#FFD400]"
                        }`}
                      >
                        <Eye className="size-3.5" />
                        <span>
                          {item.status === "PENDING" ||
                          item.status === "PENDING_PAYMENT"
                            ? "Batalkan"
                            : item.status === "PROCESSING" ||
                                item.status === "PAID" ||
                                item.status === "READY_TO_SHIP"
                              ? "Kirim & Resi"
                              : item.status === "SHIPPED"
                                ? "Selesaikan"
                                : "Detail"}
                        </span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

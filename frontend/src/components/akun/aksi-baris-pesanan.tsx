"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { useBatalkanPesanan } from "@/features/pesanan/pesanan.hooks";

interface AksiBarisPesananProps {
  readonly orderNumber: string;
  readonly status: string;
}

export function AksiBarisPesanan({
  orderNumber,
  status,
}: AksiBarisPesananProps) {
  const { t } = useBahasa();

  const [konfirmasiBatal, setKonfirmasiBatal] = useState(false);
  const batalkanMutation = useBatalkanPesanan();

  const hrefDetail = `/pesanan/${encodeURIComponent(orderNumber)}`;
  const hrefBayar = `/pembayaran/${encodeURIComponent(orderNumber)}?dari=pesanan`;
  const hrefAdmin = `/kontak?pesanan=${encodeURIComponent(orderNumber)}`;

  const belumBayar = status === "PENDING" || status === "PENDING_PAYMENT";
  const sudahBayarBelumKirim =
    status === "PAID" || status === "PROCESSING" || status === "READY_TO_SHIP";
  const sudahDikirim =
    status === "SHIPPED" || status === "DELIVERED" || status === "COMPLETED";

  async function handleBatalkan() {
    try {
      await batalkanMutation.mutateAsync(orderNumber);
      setKonfirmasiBatal(false);
      toast.success(t(`Pesanan #${orderNumber} dibatalkan.`));
    } catch (error) {
      toast.error(
        t(
          error instanceof Error
            ? error.message
            : "Gagal membatalkan pesanan. Hubungi admin untuk bantuan lebih lanjut.",
        ),
      );
    }
  }

  if (konfirmasiBatal) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={batalkanMutation.isPending}
          onClick={() => void handleBatalkan()}
          className="inline-flex h-8 items-center rounded-none bg-red-600 px-2.5 text-[11px] font-black text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          <T>{batalkanMutation.isPending ? "..." : "Ya, Batalkan"}</T>
        </button>
        <button
          type="button"
          onClick={() => setKonfirmasiBatal(false)}
          className="inline-flex h-8 items-center rounded-none border border-[#D4D4D4] bg-white px-2.5 text-[11px] font-bold text-[#171717]"
        >
          <T>{"Batal"}</T>
        </button>
      </div>
    );
  }

  if (belumBayar) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Link
          href={hrefBayar}
          className="inline-flex h-8 items-center justify-center rounded-none bg-[#FFD400] px-3 text-[11px] font-black text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <T>{"Bayar"}</T>
        </Link>
        <button
          type="button"
          onClick={() => setKonfirmasiBatal(true)}
          className="inline-flex h-8 items-center justify-center rounded-none border border-red-200 bg-red-50 px-3 text-[11px] font-bold text-red-700 transition hover:bg-red-600 hover:text-white"
        >
          <T>{"Batalkan"}</T>
        </button>
      </div>
    );
  }

  if (sudahBayarBelumKirim) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Link
          href={hrefAdmin}
          className="inline-flex h-8 items-center justify-center rounded-none border border-[#171717] bg-white px-2.5 text-[11px] font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
        >
          <T>{"Hubungi Admin"}</T>
        </Link>
        <button
          type="button"
          onClick={() => setKonfirmasiBatal(true)}
          className="inline-flex h-8 items-center justify-center rounded-none border border-red-200 bg-red-50 px-2.5 text-[11px] font-bold text-red-700 transition hover:bg-red-600 hover:text-white"
        >
          <T>{"Batalkan"}</T>
        </button>
      </div>
    );
  }

  if (sudahDikirim) {
    const selesai = status === "COMPLETED";

    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Link
          href={hrefAdmin}
          className="inline-flex h-8 items-center justify-center rounded-none border border-[#171717] bg-white px-2.5 text-[11px] font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
        >
          <T>{"Hubungi Admin"}</T>
        </Link>
        <Link
          href={selesai ? `${hrefDetail}#ulasan-pesanan` : hrefDetail}
          className="inline-flex h-8 items-center justify-center rounded-none bg-[#FFD400] px-3 text-[11px] font-black text-[#171717] transition hover:bg-[#E5BE00]"
        >
          <T>{selesai ? "Beri Ulasan" : "Lacak"}</T>
        </Link>
      </div>
    );
  }

  // Dibatalkan / Kedaluwarsa / Refund
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <Link
        href={hrefAdmin}
        className="inline-flex h-8 items-center justify-center rounded-none border border-[#171717] bg-white px-2.5 text-[11px] font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
      >
        <T>{"Hubungi Admin"}</T>
      </Link>
      <Link
        href={hrefDetail}
        className="inline-flex h-8 items-center justify-center rounded-none border border-[#D4D4D4] bg-white px-2.5 text-[11px] font-bold text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
      >
        Detail
      </Link>
    </div>
  );
}

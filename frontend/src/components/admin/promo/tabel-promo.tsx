"use client";

import { CalendarDays, Edit3, Power, Tag } from "lucide-react";

import type { PromoAdmin } from "../../../features/promo/promo.types";

interface TabelPromoProps {
  readonly promos: readonly PromoAdmin[];
  readonly isLoading?: boolean;
  readonly isDeactivating?: boolean;
  readonly onEdit: (promo: PromoAdmin) => void;
  readonly onDeactivate: (promo: PromoAdmin) => void;
}

const formatRupiah = (nilai: string | number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(nilai) || 0);
};

const formatTanggal = (tanggal: string): string => {
  const parsed = new Date(tanggal);
  if (Number.isNaN(parsed.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
};

function tentukanStatus(promo: PromoAdmin): {
  readonly label: string;
  readonly className: string;
} {
  const sekarang = Date.now();

  if (!promo.isActive) {
    return {
      label: "Nonaktif",
      className: "bg-neutral-200 text-neutral-600",
    };
  }

  if (sekarang < new Date(promo.startsAt).getTime()) {
    return {
      label: "Terjadwal",
      className: "bg-sky-100 text-sky-800",
    };
  }

  if (sekarang > new Date(promo.endsAt).getTime()) {
    return {
      label: "Kedaluwarsa",
      className: "bg-red-100 text-red-700",
    };
  }

  if (promo.maxUsage !== null && promo.remainingQuota === 0) {
    return {
      label: "Kuota Habis",
      className: "bg-amber-100 text-amber-800",
    };
  }

  return {
    label: "Aktif",
    className: "bg-emerald-100 text-emerald-800",
  };
}

export function TabelPromo({
  promos,
  isLoading = false,
  isDeactivating = false,
  onEdit,
  onDeactivate,
}: TabelPromoProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 py-2">
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="h-14 animate-pulse bg-[#F4F5F7]" />
        ))}
      </div>
    );
  }

  if (promos.length === 0) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center rounded-none border border-dashed border-[#D4D4D4] bg-[#F9FAFB] px-6 text-center">
        <Tag className="mb-3 h-9 w-9 text-[#9CA3AF]" />
        <h3 className="text-sm font-black uppercase text-[#171717]">
          Belum Ada Promo
        </h3>
        <p className="mt-1 max-w-sm text-xs text-[#737373]">
          Buat promo atau kode voucher pertama untuk penawaran spesial pelanggan
          ZUGOCAM.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-[#E5E7EB]">
      <table className="w-full min-w-[780px] border-collapse text-left text-xs">
        <thead className="border-b border-[#171717] bg-[#F4F5F7] text-[10px] font-black uppercase tracking-wider text-[#525252]">
          <tr>
            <th className="px-4 py-3.5">Promo &amp; Kode</th>
            <th className="px-4 py-3.5">Diskon</th>
            <th className="px-4 py-3.5">Penggunaan</th>
            <th className="px-4 py-3.5">Periode</th>
            <th className="px-4 py-3.5 text-center">Status</th>
            <th className="px-4 py-3.5 text-right">Aksi</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E5E7EB] bg-white">
          {promos.map((promo) => {
            const status = tentukanStatus(promo);

            return (
              <tr key={promo.id} className="transition hover:bg-[#FAFAFA]">
                <td className="px-4 py-3.5">
                  <div className="inline-block border border-[#171717] bg-[#FFD400] px-2 py-0.5 font-mono text-[11px] font-black text-[#171717]">
                    {promo.code}
                  </div>
                  <div className="mt-1.5 max-w-56 truncate font-bold text-[#171717]">
                    {promo.name}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold text-[#525252]">
                    {promo.appliesToAllProducts
                      ? "Berlaku: Semua produk"
                      : `Berlaku: ${promo.applicableProducts.length} produk tertentu`}
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <div className="font-black text-[#171717]">
                    {promo.discountType === "PERCENTAGE"
                      ? `${Number(promo.discountValue)}%`
                      : formatRupiah(promo.discountValue)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#737373]">
                    Min. {formatRupiah(promo.minPurchase)}
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <div className="font-mono font-bold text-[#171717]">
                    {promo.usedCount} / {promo.maxUsage ?? "∞"}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#737373]">
                    {promo.remainingQuota === null
                      ? "Tanpa batas kuota"
                      : `${promo.remainingQuota} tersisa`}
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5 text-[#404040]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#171717]" />
                    <span>{formatTanggal(promo.startsAt)}</span>
                  </div>
                  <div className="mt-0.5 pl-5 text-[11px] text-[#737373]">
                    s/d {formatTanggal(promo.endsAt)}
                  </div>
                </td>

                <td className="px-4 py-3.5 text-center">
                  <span
                    className={`inline-block px-2.5 py-1 text-[10px] font-black uppercase ${status.className}`}
                  >
                    {status.label}
                  </span>
                </td>

                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(promo)}
                      aria-label={`Edit promo ${promo.code}`}
                      className="flex size-8 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:bg-[#FFD400] hover:text-[#171717]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    {promo.isActive && (
                      <button
                        type="button"
                        onClick={() => onDeactivate(promo)}
                        disabled={isDeactivating}
                        aria-label={`Nonaktifkan promo ${promo.code}`}
                        className="flex size-8 items-center justify-center rounded-none border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TabelPromo;

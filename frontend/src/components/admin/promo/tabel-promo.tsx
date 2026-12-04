"use client";

import {
  CalendarDays,
  Edit3,
  Power,
  Tag,
} from "lucide-react";

import type {
  PromoAdmin,
} from "../../../features/promo/promo.types";

// Properti tabel promo.
interface TabelPromoProps {
  readonly promos: readonly PromoAdmin[];
  readonly isLoading?: boolean;
  readonly isDeactivating?: boolean;
  readonly onEdit: (promo: PromoAdmin) => void;
  readonly onDeactivate: (promo: PromoAdmin) => void;
}

// Format Rupiah.
const formatRupiah = (nilai: string | number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(nilai) || 0);
};

// Format tanggal.
const formatTanggal = (tanggal: string): string => {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(tanggal));
}

// Menentukan status promo.
function tentukanStatus(promo: PromoAdmin): {
  readonly label: string;
  readonly className: string;
} {
  const sekarang = Date.now();

  if (!promo.isActive) {
    return {
      label: "Nonaktif",
      className:
        "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400",
    };
  }

  if (sekarang < new Date(promo.startsAt).getTime()) {
    return {
      label: "Terjadwal",
      className:
        "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    };
  }

  if (sekarang > new Date(promo.endsAt).getTime()) {
    return {
      label: "Kedaluwarsa",
      className:
        "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    };
  }

  if (
    promo.maxUsage !== null &&
    promo.remainingQuota === 0
  ) {
    return {
      label: "Kuota Habis",
      className:
        "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    };
  }

  return {
    label: "Aktif",
    className:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  };
}

// Tabel manajemen promo.
export function TabelPromo({
  promos,
  isLoading = false,
  isDeactivating = false,
  onEdit,
  onDeactivate,
}: TabelPromoProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-52 items-center justify-center rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        <div className="text-sm text-neutral-500">
          Memuat data promo...
        </div>
      </div>
    );
  }

  if (promos.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white px-6 text-center dark:border-neutral-700 dark:bg-neutral-900">
        <Tag className="mb-3 h-10 w-10 text-neutral-400" />

        <h3 className="font-semibold text-neutral-900 dark:text-white">
          Belum ada promo
        </h3>

        <p className="mt-1 max-w-sm text-sm text-neutral-500">
          Buat promo pertama untuk memberikan penawaran spesial kepada pelanggan ZUGOCAM.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-237.5 text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950">
            <tr>
              <th className="px-5 py-4 font-semibold">
                Promo
              </th>

              <th className="px-5 py-4 font-semibold">
                Diskon
              </th>

              <th className="px-5 py-4 font-semibold">
                Penggunaan
              </th>

              <th className="px-5 py-4 font-semibold">
                Periode
              </th>

              <th className="px-5 py-4 font-semibold">
                Status
              </th>

              <th className="px-5 py-4 text-right font-semibold">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {promos.map((promo) => {
              const status = tentukanStatus(promo);

              return (
                <tr
                  key={promo.id}
                  className="transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                >
                  <td className="px-5 py-4">
                    <div className="font-mono font-bold text-neutral-900 dark:text-white">
                      {promo.code}
                    </div>

                    <div className="mt-1 max-w-56 truncate text-xs text-neutral-500">
                      {promo.name}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-semibold text-neutral-900 dark:text-white">
                      {promo.discountType === "PERCENTAGE"
                        ? `${Number(promo.discountValue)}%`
                        : formatRupiah(promo.discountValue)}
                    </div>

                    <div className="mt-1 text-xs text-neutral-500">
                      Minimum{" "}
                      {formatRupiah(promo.minPurchase)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-neutral-800 dark:text-neutral-200">
                      {promo.usedCount}
                      {" / "}
                      {promo.maxUsage ?? "∞"}
                    </div>

                    <div className="mt-1 text-xs text-neutral-500">
                      {promo.remainingQuota === null
                        ? "Tanpa batas kuota"
                        : `${promo.remainingQuota} tersisa`}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                      <CalendarDays className="h-3.5 w-3.5" />

                      {formatTanggal(promo.startsAt)}
                    </div>

                    <div className="mt-1 pl-5 text-xs text-neutral-500">
                      s/d {formatTanggal(promo.endsAt)}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(promo)}
                        aria-label={`Edit promo ${promo.code}`}
                        className="rounded-lg border border-neutral-200 p-2 text-neutral-600 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-amber-950/30"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      {promo.isActive && (
                        <button
                          type="button"
                          onClick={() => onDeactivate(promo)}
                          disabled={isDeactivating}
                          aria-label={`Nonaktifkan promo ${promo.code}`}
                          className="rounded-lg border border-neutral-200 p-2 text-rose-600 transition hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-rose-950/30"
                        >
                          <Power className="h-4 w-4" />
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
    </div>
  );
}

export default TabelPromo;

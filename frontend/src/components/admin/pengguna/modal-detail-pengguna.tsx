"use client";

import {
  Calendar,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Shield,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import { useDetailPenggunaAdmin } from "@/features/pengguna/pengguna.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

interface ModalDetailPenggunaProps {
  readonly userId: string | null;
  readonly onClose: () => void;
}

function formatTanggalWaktu(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "-";

  return `${new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)} WIB`;
}

/**
 * Modal detail pengguna beserta ringkasan alamat dan pesanan terakhir.
 */
export function ModalDetailPengguna({
  userId,
  onClose,
}: ModalDetailPenggunaProps) {
  const detailQuery = useDetailPenggunaAdmin(userId);

  if (!userId) {
    return null;
  }

  const pengguna = detailQuery.data?.data;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Detail Pengguna"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A7D00]">
              DETAIL PENGGUNA
            </p>
            <h2 className="text-base font-black text-[#171717]">
              Informasi Akun &amp; Aktivitas
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal detail pengguna"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {detailQuery.isLoading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-sm text-gray-500">
              <Loader2 className="h-6 w-6 animate-spin text-[#9A7D00]" />
              <span>Memuat detail pengguna...</span>
            </div>
          ) : detailQuery.isError || !pengguna ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Gagal memuat detail pengguna. Silakan coba lagi.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header Profil */}
              <div className="flex flex-col gap-4 rounded-xl border border-gray-200/80 bg-[#FAFAFB] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[#9A7D00]">
                    {pengguna.role === "ADMIN" ||
                    pengguna.role === "SUPER_ADMIN" ? (
                      <Shield className="h-5 w-5" />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-black text-[#171717]">
                      {pengguna.name}
                    </h3>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5" />
                        {pengguna.email}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5" />
                        {pengguna.phone ?? "-"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      pengguna.role === "ADMIN" ||
                      pengguna.role === "SUPER_ADMIN"
                        ? "border-sky-200 bg-sky-50 text-sky-700"
                        : "border-gray-200 bg-gray-100 text-gray-700"
                    }`}
                  >
                    {pengguna.role}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      pengguna.isActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-rose-200 bg-rose-50 text-rose-700"
                    }`}
                  >
                    {pengguna.isActive ? "ACTIVE" : "NONAKTIF"}
                  </span>
                </div>
              </div>

              {/* Ringkasan Angka */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-gray-200/80 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                    Total Pesanan
                  </p>
                  <p className="mt-1 text-lg font-black text-[#171717]">
                    {pengguna.orderCount}
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200/80 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                    Alamat Tersimpan
                  </p>
                  <p className="mt-1 text-lg font-black text-[#171717]">
                    {pengguna.addressCount}
                  </p>
                </div>
                <div className="rounded-xl border border-gray-200/80 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                    Terdaftar
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs font-bold text-[#171717]">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                    <span className="truncate">
                      {formatTanggalWaktu(pengguna.createdAt)}
                    </span>
                  </p>
                </div>
              </div>

              {/* Pesanan Terakhir */}
              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Pesanan Terakhir
                </h4>

                {pengguna.recentOrders.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-4 text-center text-xs text-gray-500">
                    Pengguna ini belum memiliki riwayat pesanan.
                  </p>
                ) : (
                  <div className="divide-y divide-gray-100 rounded-xl border border-gray-200/80">
                    {pengguna.recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#171717]">
                            {order.orderNumber}
                          </p>
                          <p className="text-gray-500">
                            {formatTanggalWaktu(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#171717]">
                            {formatRupiah(order.total)}
                          </p>
                          <span className="inline-block rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-700">
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Alamat Tersimpan */}
              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-500">
                  <MapPin className="h-3.5 w-3.5" />
                  Alamat Tersimpan
                </h4>

                {pengguna.addresses.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-4 text-center text-xs text-gray-500">
                    Belum ada alamat pengiriman tersimpan.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {pengguna.addresses.map((alamat) => (
                      <div
                        key={alamat.id}
                        className="rounded-xl border border-gray-200/80 p-3 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#171717]">
                            {alamat.label}
                          </span>
                          {alamat.isDefault && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-[#9A7D00]">
                              Utama
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-medium text-gray-700">
                          {alamat.recipientName} · {alamat.phone}
                        </p>
                        <p className="mt-0.5 text-gray-500">
                          {alamat.addressLine}
                          {alamat.district ? `, ${alamat.district}` : ""},{" "}
                          {alamat.city}, {alamat.province} {alamat.postalCode}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

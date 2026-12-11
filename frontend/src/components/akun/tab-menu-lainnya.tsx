"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";
import { getIntlLocale } from "@/i18n/language.store";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  LogOut,
  Package,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  ModalFormUlasan,
  type TargetModalUlasan,
} from "@/components/ulasan/modal-form-ulasan";
import type {
  ReturSayaItem,
  UlasanSayaItem,
} from "@/features/pengguna/akun-aktivitas.hooks";
import type { ProfilPengguna } from "@/features/pengguna/pengguna.types";
import type { Pesanan } from "@/features/pesanan/pesanan.types";
import { useHapusUlasan } from "@/features/ulasan/ulasan.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

import { AksiBarisPesanan } from "./aksi-baris-pesanan";
import {
  getBadgeStatusPesanan,
  getIkonAktivitasAkun,
  type AktivitasAkunItem,
} from "./tab-dashboard-akun";

function formatTanggalPendek(iso: string): string {
  const tgl = new Date(iso);
  if (Number.isNaN(tgl.getTime())) return "-";
  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(tgl);
}

/* =========================================================
 * TAB PESANAN SAYA
 * ========================================================= */
export function TabPesananSaya({
  pesananList,
}: {
  readonly pesananList: Pesanan[];
}) {
  const { t } = useBahasa();

  const [filterStatus, setFilterStatus] = useState<string>("semua");

  const daftarTerfilter = pesananList.filter((order) => {
    const status = order.status as string;
    if (filterStatus === "semua") return true;
    if (filterStatus === "menunggu") {
      return status === "PENDING" || status === "PENDING_PAYMENT";
    }
    if (filterStatus === "diproses") {
      return (
        status === "PAID" ||
        status === "PROCESSING" ||
        status === "READY_TO_SHIP"
      );
    }
    if (filterStatus === "dikirim") return status === "SHIPPED";
    if (filterStatus === "selesai") {
      return status === "COMPLETED" || status === "DELIVERED";
    }
    if (filterStatus === "batal") {
      return status === "CANCELLED" || status === "EXPIRED";
    }
    return true;
  });

  const tabFilter = [
    { id: "semua", label: "Semua" },
    { id: "menunggu", label: "Menunggu Bayar" },
    { id: "diproses", label: "Diproses" },
    { id: "dikirim", label: "Dikirim" },
    { id: "selesai", label: "Selesai" },
    { id: "batal", label: "Dibatalkan" },
  ] as const;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            <T>{"Pesanan Saya"}</T>
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          <T>
            {
              "Pantau seluruh transaksi, selesaikan pembayaran, dan cek status pengiriman pesanan Anda."
            }
          </T>
        </p>
      </div>

      {/* Filter Tab */}
      <div className="flex flex-wrap gap-1.5">
        {tabFilter.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={`h-9 rounded-none border px-3.5 text-xs font-black uppercase transition ${
              filterStatus === tab.id
                ? "border-[#171717] bg-[#FFD400] text-[#171717]"
                : "border-[#D4D4D4] bg-white text-[#525252] hover:border-[#171717] hover:text-[#171717]"
            }`}
          >
            <T>{tab.label}</T>
          </button>
        ))}
      </div>

      {/* Tabel Pesanan */}
      <div className="overflow-x-auto rounded-none border border-[#D4D4D4] bg-white">
        {daftarTerfilter.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Package className="mx-auto size-10 text-[#9CA3AF]" />
            <p className="mt-3 text-xs font-black uppercase text-[#171717]">
              <T>{"Tidak Ada Pesanan pada Filter Ini"}</T>
            </p>
            <Link
              href="/produk"
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717]"
            >
              <span>
                <T>{"Jelajahi Katalog"}</T>
              </span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        ) : (
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#F4F5F7] text-[11px] font-black text-[#171717]">
                <th className="px-3.5 py-2.5">
                  <T>{"No. Pesanan"}</T>
                </th>
                <th className="px-3.5 py-2.5">
                  <T>{"Tanggal"}</T>
                </th>
                <th className="px-3.5 py-2.5">
                  <T>{"Produk"}</T>
                </th>
                <th className="px-3.5 py-2.5">Total</th>
                <th className="px-3.5 py-2.5 text-center">
                  <T>{"Status Bayar"}</T>
                </th>
                <th className="px-3.5 py-2.5 text-center">
                  <T>{"Status Pesanan"}</T>
                </th>
                <th className="px-3.5 py-2.5 text-center">
                  <T>{"Aksi"}</T>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {daftarTerfilter.map((order) => {
                const badge = getBadgeStatusPesanan(order.status);
                const itemPertama = order.items[0];

                return (
                  <tr key={order.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-3.5 py-3 font-mono text-[11px] font-black text-[#171717]">
                      <Link
                        href={`/pesanan/${encodeURIComponent(order.orderNumber)}`}
                        title={t("Lihat Detail & Invoice Pesanan")}
                        className="underline decoration-[#FFD400] decoration-2 underline-offset-2 hover:text-[#9A7D00]"
                      >
                        #{order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-3.5 py-3 text-[#525252]">
                      {formatTanggalPendek(order.createdAt)}
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative flex size-10 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB]">
                          {itemPertama?.productImageUrl ? (
                            <Image
                              src={itemPertama.productImageUrl}
                              alt={itemPertama.productName}
                              fill
                              sizes="40px"
                              unoptimized
                              className="object-contain p-0.5"
                            />
                          ) : (
                            <Camera size={16} className="text-[#C6CAD2]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-bold text-[#171717]">
                            <T>
                              {itemPertama?.productName ?? "Produk ZUGOCAM"}
                            </T>
                          </p>
                          <p className="text-[11px] text-[#737373]">
                            × {itemPertama?.quantity ?? 1}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3.5 py-3 font-black text-[#171717]">
                      {formatRupiah(order.grandTotal)}
                    </td>
                    <td className="px-3.5 py-3 text-center">
                      <span
                        className={`inline-block min-w-20 px-2.5 py-1 text-[11px] font-bold ${badge.bayarClass}`}
                      >
                        {badge.bayarLabel}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-center">
                      <span
                        className={`inline-block min-w-20 px-2.5 py-1 text-[11px] font-bold ${badge.pesananClass}`}
                      >
                        {badge.pesananLabel}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-center">
                      <AksiBarisPesanan
                        orderNumber={order.orderNumber}
                        status={order.status}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* =========================================================
 * TAB REVIEW SAYA
 * ========================================================= */
interface ItemMenungguUlasan {
  readonly orderItemId: string;
  readonly orderNumber: string;
  readonly placedAt: string;
  readonly productName: string;
  readonly productImageUrl: string | null;
  readonly quantity: number;
}

export function TabReviewSaya({
  ulasanList,
  pesananList = [],
}: {
  readonly ulasanList: UlasanSayaItem[];
  readonly pesananList?: Pesanan[];
}) {
  const { t } = useBahasa();

  const daftarUlasan = Array.isArray(ulasanList) ? ulasanList : [];
  const daftarPesanan = Array.isArray(pesananList) ? pesananList : [];

  const [targetModal, setTargetModal] = useState<TargetModalUlasan | null>(
    null,
  );
  const [konfirmasiHapusId, setKonfirmasiHapusId] = useState<string | null>(
    null,
  );
  const hapusMutation = useHapusUlasan();

  const orderItemSudahDiulas = new Set<string>();
  for (const ulasan of daftarUlasan) {
    if (ulasan.orderItem?.id) {
      orderItemSudahDiulas.add(ulasan.orderItem.id);
    }
  }

  const menungguUlasan: ItemMenungguUlasan[] = [];
  for (const order of daftarPesanan) {
    if (order.status !== "COMPLETED") continue;
    for (const item of order.items) {
      if (item.productId === null || orderItemSudahDiulas.has(item.id)) {
        continue;
      }
      menungguUlasan.push({
        orderItemId: item.id,
        orderNumber: order.orderNumber,
        placedAt: order.createdAt,
        productName: item.productName,
        productImageUrl: item.productImageUrl,
        quantity: item.quantity,
      });
    }
  }

  async function handleHapusUlasan(reviewId: string) {
    try {
      await hapusMutation.mutateAsync(reviewId);
      setKonfirmasiHapusId(null);
      toast.success(t("Ulasan berhasil dihapus."));
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Gagal menghapus ulasan."),
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            <T>{"Review Saya"}</T>
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          <T>
            {
              "Tulis rating untuk pesanan yang telah selesai atau kelola ulasan produk Anda di ZUGOCAM."
            }
          </T>
        </p>
      </div>

      {/* Bagian 1: Item Pesanan Selesai yang Menunggu Ulasan */}
      {menungguUlasan.length > 0 && (
        <section className="space-y-3 rounded-none border border-[#171717] bg-[#FFFBEB]/60 p-4 shadow-[4px_4px_0px_0px_#171717]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#171717]">
              <Star className="size-4 fill-[#FFD400] text-[#171717]" />
              <span>
                <T>{"Menunggu Ulasan Kamu ("}</T>
                {menungguUlasan.length})
              </span>
            </h2>
            <span className="bg-[#171717] px-2 py-0.5 text-[10px] font-black uppercase text-[#FFD400]">
              <T>{"Pesanan Selesai"}</T>
            </span>
          </div>

          <div className="space-y-2.5">
            {menungguUlasan.map((item) => (
              <div
                key={item.orderItemId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#171717] bg-white p-3.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="relative flex size-12 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB]">
                    {item.productImageUrl ? (
                      <Image
                        src={item.productImageUrl}
                        alt={item.productName}
                        fill
                        sizes="48px"
                        unoptimized
                        className="object-contain p-1"
                      />
                    ) : (
                      <Camera size={18} className="text-[#C6CAD2]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-xs font-black uppercase text-[#171717]">
                      {item.productName}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#737373]">
                      <Link
                        href={`/pesanan/${encodeURIComponent(item.orderNumber)}`}
                        className="font-mono font-bold text-[#171717] underline decoration-[#FFD400] decoration-2 underline-offset-2"
                      >
                        #{item.orderNumber}
                      </Link>
                      <span>• {item.quantity} unit</span>
                      <span>• {formatTanggalPendek(item.placedAt)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setTargetModal({
                      mode: "buat",
                      orderItemId: item.orderItemId,
                      orderNumber: item.orderNumber,
                      productName: item.productName,
                      productImageUrl: item.productImageUrl,
                    })
                  }
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-none border border-[#171717] bg-[#FFD400] px-3.5 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
                >
                  <Star className="size-3.5 fill-[#171717] text-[#171717]" />
                  <span>
                    <T>{"Tulis Ulasan"}</T>
                  </span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bagian 2: Daftar Ulasan yang Sudah Terbit */}
      {daftarUlasan.length === 0 ? (
        <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-12 text-center">
          <Star className="mx-auto size-10 text-[#9CA3AF]" />
          <p className="mt-3 text-xs font-black uppercase text-[#171717]">
            <T>{"Belum Ada Ulasan Terbit"}</T>
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            <T>
              {menungguUlasan.length > 0
                ? "Pilih salah satu produk di atas untuk mulai memberikan rating & ulasan."
                : "Ulasan yang Anda tulis setelah pesanan berstatus Selesai akan muncul di sini."}
            </T>
          </p>
          {menungguUlasan.length === 0 && (
            <Link
              href="/akun/pesanan-saya"
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717]"
            >
              <span>
                <T>{"Cek Pesanan Saya"}</T>
              </span>
              <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {daftarUlasan.map((item) => (
            <div
              key={item.id}
              className="rounded-none border border-[#171717] bg-white p-4 shadow-[3px_3px_0px_0px_#171717]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex size-14 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB]">
                    {item.product.imageUrl ? (
                      <Image
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        fill
                        sizes="56px"
                        unoptimized
                        className="object-contain p-1"
                      />
                    ) : (
                      <Camera size={20} className="text-[#C6CAD2]" />
                    )}
                  </div>
                  <div>
                    <Link
                      href={`/produk/${encodeURIComponent(item.product.slug)}`}
                      className="text-xs font-black uppercase text-[#171717] hover:underline"
                    >
                      {item.product.name}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((b) => (
                          <Star
                            key={b}
                            className={`size-3.5 ${
                              b <= item.rating
                                ? "fill-[#FFD400] text-[#FFD400]"
                                : "fill-[#E5E7EB] text-[#E5E7EB]"
                            }`}
                          />
                        ))}
                      </div>
                      {item.orderItem?.order.orderNumber ? (
                        <Link
                          href={`/pesanan/${encodeURIComponent(item.orderItem.order.orderNumber)}`}
                          className="font-mono text-[10px] font-bold text-[#525252] underline decoration-[#FFD400]"
                        >
                          #{item.orderItem.order.orderNumber}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </div>

                <span className="text-[11px] text-[#737373]">
                  {formatTanggalPendek(item.createdAt)}
                </span>
              </div>

              {item.title && (
                <p className="mt-3 text-xs font-bold text-[#171717]">
                  {item.title}
                </p>
              )}
              {item.comment && (
                <p className="mt-1 text-xs leading-relaxed text-[#404040]">
                  {item.comment}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#E5E7EB] pt-3">
                {konfirmasiHapusId === item.id ? (
                  <>
                    <span className="mr-1 text-[11px] font-semibold text-red-700">
                      <T>{"Hapus ulasan ini?"}</T>
                    </span>
                    <button
                      type="button"
                      disabled={hapusMutation.isPending}
                      onClick={() => void handleHapusUlasan(item.id)}
                      className="h-7 rounded-none bg-red-600 px-2.5 text-[11px] font-black text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                      <T>
                        {hapusMutation.isPending ? "Menghapus..." : "Ya, Hapus"}
                      </T>
                    </button>
                    <button
                      type="button"
                      onClick={() => setKonfirmasiHapusId(null)}
                      className="h-7 rounded-none border border-[#D4D4D4] bg-white px-2.5 text-[11px] font-bold text-[#171717]"
                    >
                      <T>{"Batal"}</T>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setTargetModal({
                          mode: "ubah",
                          reviewId: item.id,
                          ...(item.orderItem?.order.orderNumber
                            ? { orderNumber: item.orderItem.order.orderNumber }
                            : {}),
                          productName: item.product.name,
                          productImageUrl: item.product.imageUrl,
                          ratingAwal: item.rating,
                          titleAwal: item.title,
                          commentAwal: item.comment,
                        })
                      }
                      className="inline-flex h-7 items-center gap-1 rounded-none border border-[#171717] bg-white px-2.5 text-[11px] font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
                    >
                      <Pencil className="size-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setKonfirmasiHapusId(item.id)}
                      className="inline-flex h-7 items-center gap-1 rounded-none border border-red-200 bg-red-50 px-2.5 text-[11px] font-bold text-red-700 transition hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="size-3" />
                      <span>
                        <T>{"Hapus"}</T>
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalFormUlasan
        target={targetModal}
        onTutup={() => setTargetModal(null)}
      />
    </div>
  );
}

/* =========================================================
 * TAB PENGEMBALIAN & REFUND
 * ========================================================= */
export function TabReturSaya({
  returList,
}: {
  readonly returList: ReturSayaItem[];
}) {
  useBahasa();

  const daftarRetur = Array.isArray(returList) ? returList : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              <T>{"Pengembalian & Refund"}</T>
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#525252] sm:text-sm">
            <T>
              {
                "Pantau status pengajuan retur barang atau pengembalian dana Anda."
              }
            </T>
          </p>
        </div>

        <Link
          href="/kebijakan"
          className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold text-[#171717] hover:bg-[#171717] hover:text-white"
        >
          <span>
            <T>{"Kebijakan Pengembalian"}</T>
          </span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {daftarRetur.length === 0 ? (
        <div className="rounded-none border border-dashed border-[#D4D4D4] bg-white px-6 py-12 text-center">
          <RotateCcw className="mx-auto size-10 text-[#9CA3AF]" />
          <p className="mt-3 text-xs font-black uppercase text-[#171717]">
            <T>{"Belum Ada Pengajuan Retur / Refund"}</T>
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            <T>
              {
                "Jika ada kendala pada unit yang diterima, hubungi Pusat Bantuan ZUGOCAM untuk proses klaim cepat."
              }
            </T>
          </p>
          <Link
            href="/pusat-bantuan"
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717]"
          >
            <span>
              <T>{"Hubungi Bantuan"}</T>
            </span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {daftarRetur.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-none border border-[#D4D4D4] bg-white p-4 text-xs"
            >
              <div>
                <p className="font-mono font-black text-[#171717]">
                  {item.returnNumber}
                </p>
                <p className="mt-0.5 text-[#525252]">
                  <T>{"Pesanan #"}</T>
                  {item.order.orderNumber} • {item.reason}
                </p>
                <p className="mt-1 text-[11px] text-[#737373]">
                  <T>{"Diajukan: "}</T>
                  {formatTanggalPendek(item.submittedAt)}
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block bg-[#FFD400] px-2.5 py-1 text-[10px] font-black uppercase text-[#171717]">
                  {item.status}
                </span>
                <p className="mt-1 font-black text-[#171717]">
                  {formatRupiah(item.requestedRefundAmount)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================
 * TAB NOTIFIKASI & AKTIVITAS
 * ========================================================= */
export function TabNotifikasiAkun({
  aktivitas,
}: {
  readonly aktivitas: AktivitasAkunItem[];
}) {
  useBahasa();

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2.5">
          <IkonZugocam nama="notifikasi" ukuran={36} />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            <T>{"Notifikasi & Aktivitas"}</T>
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          <T>
            {
              "Riwayat pembaruan pesanan, pengiriman, ulasan, dan promo terbaru."
            }
          </T>
        </p>
      </div>

      <div className="divide-y divide-[#E5E7EB] rounded-none border border-[#D4D4D4] bg-white">
        {aktivitas.map((item) => {
          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-[#FAFAFA]"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center bg-[#F4F5F7] text-[#171717]">
                  <IkonZugocam
                    nama={getIkonAktivitasAkun(item.jenis)}
                    ukuran={32}
                  />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#171717]">
                    <T>{item.teks}</T>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#737373]">
                    {item.waktu}
                  </p>
                </div>
              </div>
              <ChevronRight className="size-4 shrink-0 text-[#737373]" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================
 * TAB KEAMANAN AKUN
 * ========================================================= */
export function TabKeamananAkun({
  profil,
  sedangLogout,
  onLogout,
}: {
  readonly profil: ProfilPengguna;
  readonly sedangLogout: boolean;
  readonly onLogout: () => void;
}) {
  useBahasa();

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            <T>{"Keamanan Akun"}</T>
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          <T>
            {
              "Informasi status verifikasi dan sesi login aktif akun ZUGOCAM Anda."
            }
          </T>
        </p>
      </div>

      <div className="space-y-4 rounded-none border border-[#D4D4D4] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center bg-[#ECFDF5] text-[#15803D]">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <p className="text-xs font-black uppercase text-[#171717]">
                <T>{"Status Keamanan: Aktif & Terverifikasi"}</T>
              </p>
              <p className="text-xs text-[#525252]">
                <T>
                  {"Login terlindungi dengan sesi cookie HttpOnly aman untuk"}
                </T>
                <T> </T>
                <strong>{profil.email}</strong>.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#15803D]">
            <CheckCircle2 className="size-3.5" />
            <T>{"Terverifikasi"}</T>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#171717]">
              <T>{"Akhiri Sesi di Perangkat Ini"}</T>
            </p>
            <p className="text-xs text-[#737373]">
              <T>
                {
                  "Keluar dengan aman jika Anda sedang menggunakan perangkat bersama."
                }
              </T>
            </p>
          </div>

          <button
            type="button"
            disabled={sedangLogout}
            onClick={onLogout}
            className="inline-flex h-10 items-center gap-2 rounded-none border border-red-300 bg-red-50 px-4 text-xs font-black uppercase text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
          >
            <LogOut className="size-4" />
            <span>
              <T>{sedangLogout ? "Keluar..." : "Keluar dari Akun"}</T>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
 * TAB PENGATURAN
 * ========================================================= */
export function TabPengaturanAkun() {
  useBahasa();

  const [notifPesanan, setNotifPesanan] = useState(true);
  const [notifPromo, setNotifPromo] = useState(true);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2.5">
          <IkonZugocam nama="pengaturan" ukuran={36} />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            <T>{"Pengaturan"}</T>
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          <T>
            {"Atur preferensi notifikasi dan akses informasi layanan ZUGOCAM."}
          </T>
        </p>
      </div>

      <div className="divide-y divide-[#E5E7EB] rounded-none border border-[#D4D4D4] bg-white">
        <label className="flex cursor-pointer items-center justify-between gap-4 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <IkonZugocam nama="notifikasi" ukuran={36} />
            <div>
              <p className="text-xs font-black text-[#171717]">
                <T>{"Notifikasi Status Pesanan"}</T>
              </p>
              <p className="text-xs text-[#737373]">
                <T>
                  {
                    "Tampilkan pembaruan pembayaran, pengemasan, dan pengiriman di dashboard akun."
                  }
                </T>
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={notifPesanan}
            onChange={(event) => setNotifPesanan(event.target.checked)}
            className="size-4 shrink-0 accent-[#171717]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <IkonZugocam nama="kamera" ukuran={36} />
            <div>
              <p className="text-xs font-black text-[#171717]">
                <T>{"Info Promo & Rilis Gear Terbaru"}</T>
              </p>
              <p className="text-xs text-[#737373]">
                <T>
                  {
                    "Terima pengingat promo eksklusif kamera, lensa, dan aksesoris ZUGOCAM."
                  }
                </T>
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={notifPromo}
            onChange={(event) => setNotifPromo(event.target.checked)}
            className="size-4 shrink-0 accent-[#171717]"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-xs font-bold text-[#171717]">
            <T>{"Bantuan & Kebijakan Layanan"}</T>
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/pusat-bantuan"
              className="inline-flex items-center gap-2 rounded-none border border-[#D4D4D4] px-3 py-1.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
            >
              <IkonZugocam nama="layanan" ukuran={24} />
              <T>{"Pusat Bantuan"}</T>
            </Link>
            <Link
              href="/kebijakan"
              className="inline-flex items-center gap-2 rounded-none border border-[#D4D4D4] px-3 py-1.5 text-xs font-bold text-[#171717] hover:border-[#171717]"
            >
              <IkonZugocam nama="garansi" ukuran={24} />
              <T>{"Kebijakan & Privasi"}</T>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

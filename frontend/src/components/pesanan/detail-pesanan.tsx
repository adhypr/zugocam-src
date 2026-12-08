"use client";

import Image from "next/image";
import Link from "next/link";

import { useEffect, useState } from "react";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Package,
  Pencil,
  Printer,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";

import { toast } from "sonner";

import {
  ModalFormUlasan,
  type TargetModalUlasan,
} from "@/components/ulasan/modal-form-ulasan";
import { useUlasanSaya } from "@/features/pengguna/akun-aktivitas.hooks";
import type { UlasanSaya } from "@/features/ulasan/ulasan.types";
import { formatRupiah } from "@/lib/format-rupiah";

import {
  useBatalkanPesanan,
  useDetailPesanan,
} from "@/features/pesanan/pesanan.hooks";

import { StatusPesanan } from "./status-pesanan";

// Properti detail pesanan.
interface DetailPesananProps {
  reference: string;
}

// Format tanggal dengan lokal Indonesia.
function formatTanggal(tanggal: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(tanggal));
}

// Label metode pembayaran.
function labelMetodePembayaran(metode: string): string {
  switch (metode) {
    case "TRANSFER_MANUAL":
      return "Transfer bank";

    case "COD":
      return "Bayar di tempat";

    case "QRIS_MANUAL":
    default:
      return "QRIS manual";
  }
}

// Komponen detail satu pesanan.
export function DetailPesanan({ reference }: DetailPesananProps) {
  const { data, isLoading, isError, refetch } = useDetailPesanan(reference);

  const mutation = useBatalkanPesanan();

  const [menungguKonfirmasi, setMenungguKonfirmasi] = useState(false);
  const [targetUlasan, setTargetUlasan] = useState<TargetModalUlasan | null>(
    null,
  );

  const pesananSelesai = data?.data?.status === "COMPLETED";
  const ulasanSayaQuery = useUlasanSaya(pesananSelesai);
  const nomorPesanan = data?.data?.orderNumber;

  useEffect(() => {
    if (nomorPesanan) {
      document.title = `Pesanan ${nomorPesanan} | ZUGOCAM`;
    }
  }, [nomorPesanan]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-2xl bg-neutral-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-neutral-100" />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center">
        <Package className="mx-auto size-10 text-neutral-300" />

        <h2 className="mt-4 text-lg font-extrabold text-neutral-950">
          Pesanan tidak ditemukan
        </h2>

        <p className="mt-2 text-sm text-neutral-500">
          Pastikan nomor pesanan benar dan pesanan tersebut milik akun yang
          sedang login.
        </p>

        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-yellow-800"
        >
          <RefreshCw className="size-4" />
          Muat ulang
        </button>
      </div>
    );
  }

  const order = data.data;

  const petaUlasanSaya = new Map<string, UlasanSaya>();
  for (const ulasan of ulasanSayaQuery.data?.data ?? []) {
    if (ulasan.orderItem?.id) {
      petaUlasanSaya.set(ulasan.orderItem.id, ulasan);
    }
  }

  const itemBisaDiulas = order.items.filter((item) => item.productId !== null);
  const itemBelumDiulas = itemBisaDiulas.filter(
    (item) => !petaUlasanSaya.has(item.id),
  );

  const bolehDibatalkan =
    order.status === "PENDING" || order.status === "PENDING_PAYMENT";

  const jumlahUnit = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  // Membatalkan pesanan setelah pengguna mengonfirmasi tindakan.
  async function konfirmasiPembatalan() {
    setMenungguKonfirmasi(false);

    try {
      await mutation.mutateAsync(order.orderNumber);

      toast.success("Pesanan berhasil dibatalkan. Stok telah dikembalikan.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Pesanan gagal dibatalkan.",
      );
    }
  }

  const alamatGabungan =
    order.shippingAddress as typeof order.shippingAddress & {
      address?: string;
    };
  const barisAlamatLengkap = alamatGabungan.streetAddress
    ? `${alamatGabungan.streetAddress}, ${alamatGabungan.district}, ${alamatGabungan.city}, ${alamatGabungan.province} ${alamatGabungan.postalCode}`
    : (alamatGabungan.address ?? "-");

  return (
    <div className="space-y-5">
      {/* Header Invoice & Aksi Cetak */}
      <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#FFD400] px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#171717]">
              INVOICE RESMI
            </span>
            <span className="text-xs font-bold text-[#737373]">
              ZUGOCAM OFFICIAL PRO GEAR
            </span>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-3.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#171717] hover:text-white print:hidden"
          >
            <Printer className="size-3.5" />
            <span>Cetak / Simpan PDF Invoice</span>
          </button>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Nomor pesanan / Invoice
            </p>

            <h2 className="mt-1 break-all font-mono text-lg font-black text-neutral-950">
              {order.orderNumber}
            </h2>

            <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-500">
              <CalendarDays className="size-3.5" />
              {formatTanggal(order.createdAt)}
            </p>
          </div>

          <StatusPesanan status={order.status} />
        </div>

        {pesananSelesai && itemBelumDiulas.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-none border border-[#171717] bg-[#FFFBEB] p-4 print:hidden">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-black uppercase text-[#171717]">
                <Star className="size-4 fill-[#FFD400] text-[#171717]" />
                <span>
                  Pesanan Selesai — {itemBelumDiulas.length} Produk Menunggu
                  Ulasanmu
                </span>
              </p>
              <p className="mt-1 text-xs leading-5 text-[#525252]">
                Bagikan pengalamanmu memakai gear dari ZUGOCAM untuk membantu
                fotografer lain.
              </p>
            </div>

            <a
              href="#ulasan-pesanan"
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
            >
              Beri Rating Sekarang
            </a>
          </div>
        )}

        {pesananSelesai &&
          itemBisaDiulas.length > 0 &&
          itemBelumDiulas.length === 0 && (
            <div className="mt-5 flex items-center gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 print:hidden">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span>
                Semua produk pada pesanan ini sudah kamu beri ulasan. Terima
                kasih!
              </span>
            </div>
          )}

        {bolehDibatalkan && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-none border border-amber-200 bg-amber-50 p-4">
            <div>
              <p className="text-sm font-bold text-amber-900">
                Menunggu pembayaran
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-800">
                Pesanan belum dianggap lunas. Selesaikan pembayaran sebelum
                batas waktu agar pesanan segera diproses.
              </p>
            </div>

            <Link
              href={`/pembayaran/${encodeURIComponent(order.orderNumber)}?dari=pesanan`}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
            >
              Bayar Sekarang
            </Link>
          </div>
        )}

        {pesananSelesai && itemBelumDiulas.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-none border border-[#171717] bg-[#FFFBEB] p-4 print:hidden">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-black uppercase text-[#171717]">
                <Star className="size-4 fill-[#FFD400] text-[#171717]" />
                <span>
                  Pesanan Selesai — {itemBelumDiulas.length} Produk Menunggu
                  Ulasanmu
                </span>
              </p>
              <p className="mt-1 text-xs leading-5 text-[#525252]">
                Bagikan pengalamanmu memakai gear dari ZUGOCAM untuk membantu
                fotografer lain.
              </p>
            </div>

            <a
              href="#ulasan-pesanan"
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
            >
              Beri Rating Sekarang
            </a>
          </div>
        )}

        {pesananSelesai &&
          itemBisaDiulas.length > 0 &&
          itemBelumDiulas.length === 0 && (
            <div className="mt-5 flex items-center gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 print:hidden">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span>
                Semua produk pada pesanan ini sudah kamu beri ulasan. Terima
                kasih!
              </span>
            </div>
          )}

        {bolehDibatalkan && (
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => {
              setMenungguKonfirmasi(true);
            }}
            className="mt-4 text-xs font-bold text-red-600 transition hover:text-red-800 disabled:opacity-50"
          >
            Batalkan pesanan
          </button>
        )}

        {menungguKonfirmasi && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-bold text-red-800">
              Batalkan pesanan ini?
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              Tindakan ini tidak dapat dibatalkan kembali.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  void konfirmasiPembatalan();
                }}
                disabled={mutation.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                Ya, batalkan
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenungguKonfirmasi(false);
                }}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-bold text-neutral-700"
              >
                Kembali
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Item produk yang dipesan. */}
      <section
        id="ulasan-pesanan"
        className="rounded-2xl border border-neutral-200 bg-white p-5"
      >
        <div className="flex items-center gap-2">
          <Package className="size-5 text-neutral-500" />

          <h2 className="text-base font-extrabold text-neutral-950">
            Produk pesanan
          </h2>

          <span className="ml-auto text-xs text-neutral-400">
            {jumlahUnit} unit
          </span>
        </div>

        <div className="mt-5 divide-y divide-neutral-100">
          {order.items.map((item) => {
            const ulasanItem = petaUlasanSaya.get(item.id);

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 gap-3">
                  <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">
                    {item.productImageUrl ? (
                      <Image
                        src={item.productImageUrl}
                        alt={item.productName}
                        fill
                        sizes="64px"
                        unoptimized
                        className="object-contain p-1"
                      />
                    ) : (
                      <Package className="size-6 text-neutral-300" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-neutral-900">
                      {item.productName}
                    </p>

                    <p className="mt-1 text-[11px] text-neutral-400">
                      SKU: {item.productSku}
                    </p>

                    <p className="mt-2 text-xs text-neutral-500">
                      {item.quantity} × {formatRupiah(Number(item.unitPrice))}
                    </p>

                    {pesananSelesai && (
                      <div className="mt-3 print:hidden">
                        {ulasanItem ? (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1 border border-[#171717] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-bold text-[#15803D]">
                              <Star className="size-3 fill-[#FFD400] text-[#171717]" />
                              Diulas ({ulasanItem.rating}/5)
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                setTargetUlasan({
                                  mode: "ubah",
                                  reviewId: ulasanItem.id,
                                  orderNumber: order.orderNumber,
                                  productName: item.productName,
                                  productImageUrl: item.productImageUrl,
                                  ratingAwal: ulasanItem.rating,
                                  titleAwal: ulasanItem.title,
                                  commentAwal: ulasanItem.comment,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-none border border-[#171717] bg-white px-2.5 py-1 text-[11px] font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
                            >
                              <Pencil className="size-3" />
                              <span>Edit Ulasan</span>
                            </button>
                          </div>
                        ) : item.productId !== null ? (
                          <button
                            type="button"
                            onClick={() =>
                              setTargetUlasan({
                                mode: "buat",
                                orderItemId: item.id,
                                orderNumber: order.orderNumber,
                                productName: item.productName,
                                productImageUrl: item.productImageUrl,
                              })
                            }
                            className="inline-flex h-8 items-center gap-1.5 rounded-none border border-[#171717] bg-[#FFD400] px-3 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
                          >
                            <Star className="size-3.5 fill-[#171717] text-[#171717]" />
                            <span>Beri Rating &amp; Ulasan</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-neutral-400">
                            Produk tidak lagi aktif untuk diulas.
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <p className="shrink-0 text-right text-sm font-extrabold tabular-nums text-neutral-950">
                  {formatRupiah(Number(item.lineTotal))}
                </p>
              </div>
            );
          })}
        </div>

        {(order.status === "SHIPPED" || order.status === "DELIVERED") && (
          <p className="mt-4 border-t border-dashed border-neutral-200 pt-3 text-[11px] text-neutral-500 print:hidden">
            Form rating &amp; ulasan produk aktif otomatis setelah status
            pesanan diselesaikan (COMPLETED).
          </p>
        )}
      </section>

      {/* Informasi alamat. */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <MapPin className="size-5 text-neutral-500" />

          <h2 className="text-base font-extrabold text-neutral-950">
            Alamat pengiriman
          </h2>
        </div>

        <div className="mt-4 rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-4">
          <p className="text-sm font-bold text-neutral-900">
            {order.shippingAddress.recipientName}
          </p>

          <p className="mt-1 text-xs text-neutral-500">
            {order.shippingAddress.phone}
          </p>

          <p className="mt-3 text-xs leading-6 text-neutral-600">
            {barisAlamatLengkap}
          </p>
        </div>
      </section>

      {/* Informasi pembayaran dan total. */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-neutral-500" />

          <h2 className="text-base font-extrabold text-neutral-950">
            Ringkasan pembayaran
          </h2>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-neutral-500">Subtotal</span>

            <span className="font-semibold tabular-nums text-neutral-900">
              {formatRupiah(Number(order.subtotal))}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-neutral-500">Ongkos kirim</span>

            <span className="font-semibold text-neutral-900">
              {formatRupiah(Number(order.shippingTotal))}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-neutral-500">Metode pembayaran</span>

            <span className="font-semibold text-neutral-900">
              {labelMetodePembayaran(order.paymentMethod)}
            </span>
          </div>

          <div className="flex justify-between gap-3 border-t border-dashed border-neutral-200 pt-4">
            <span className="text-sm font-bold text-neutral-900">
              Total pembayaran
            </span>

            <span className="text-xl font-extrabold tabular-nums text-neutral-950">
              {formatRupiah(Number(order.grandTotal))}
            </span>
          </div>
        </div>

        {order.customerNote && (
          <div className="mt-5 rounded-xl bg-neutral-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Catatan pesanan
            </p>

            <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-neutral-600">
              {order.customerNote}
            </p>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/akun/pesanan-saya"
          className="inline-flex items-center gap-2 text-xs font-bold text-neutral-600 transition hover:text-neutral-950"
        >
          <ArrowLeft className="size-4" />
          Kembali ke pesanan saya
        </Link>

        <p className="flex items-center gap-1.5 text-[10px] text-neutral-400">
          <Truck className="size-3.5" />
          Informasi pengiriman akan diperbarui toko.
        </p>
      </div>

      <ModalFormUlasan
        target={targetUlasan}
        onTutup={() => setTargetUlasan(null)}
      />
    </div>
  );
}

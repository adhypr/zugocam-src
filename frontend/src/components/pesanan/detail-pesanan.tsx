"use client";
import { getIntlLocale } from "@/i18n/language.store";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { STORE_CONTACT } from "@/features/informasi/bantuan.data";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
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
import { usePerbaruiTrackingPengiriman } from "@/features/pengiriman/pengiriman.hooks";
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
  return new Intl.DateTimeFormat(getIntlLocale(), {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(tanggal));
}

// Label metode pembayaran.
function labelMetodePembayaran(metode: string): string {
  switch (metode) {
    case "MIDTRANS":
      return "Midtrans (VA, QRIS, e-Wallet, Kartu)";

    case "bank_transfer":
      return "Transfer Bank / Virtual Account (Midtrans)";

    case "echannel":
      return "Mandiri Bill Payment (Midtrans)";

    case "permata":
      return "Permata Virtual Account (Midtrans)";

    case "qris":
      return "QRIS (Midtrans)";

    case "gopay":
      return "GoPay (Midtrans)";

    case "shopeepay":
      return "ShopeePay (Midtrans)";

    case "credit_card":
      return "Kartu Kredit / Debit (Midtrans)";

    case "cstore":
      return "Gerai Retail (Midtrans)";

    case "TRANSFER_MANUAL":
      return "Transfer bank";

    case "COD":
      return "Bayar di tempat";

    case "QRIS_MANUAL":
      return "QRIS manual";

    default:
      return metode || "QRIS manual";
  }
}

// Komponen detail satu pesanan.
export function DetailPesanan({ reference }: DetailPesananProps) {
  const { t } = useBahasa();
  const invoiceRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError, refetch } = useDetailPesanan(reference);

  const mutation = useBatalkanPesanan();
  const trackingMutation = usePerbaruiTrackingPengiriman(reference);

  const [menungguKonfirmasi, setMenungguKonfirmasi] = useState(false);
  const [resiTersalin, setResiTersalin] = useState(false);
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
          <T>{"Pesanan tidak ditemukan"}</T>
        </h2>

        <p className="mt-2 text-sm text-neutral-500">
          <T>
            {
              "Pastikan nomor pesanan benar dan pesanan tersebut milik akun yang sedang login."
            }
          </T>
        </p>

        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-yellow-800"
        >
          <RefreshCw className="size-4" />
          <T>{"Muat ulang"}</T>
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

      toast.success(t("Pesanan berhasil dibatalkan. Stok telah dikembalikan."));
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Pesanan gagal dibatalkan."),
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

  const shipmentUtama = order.shipments?.[0] ?? null;
  const infoKurirLabel =
    shipmentUtama?.courierName ||
    order.shipping?.courierName ||
    shipmentUtama?.courierCompany ||
    order.shipping?.courierCode ||
    null;
  const infoLayananLabel =
    shipmentUtama?.courierServiceName || order.shipping?.serviceName || null;

  async function salinNomorResi(waybill: string) {
    try {
      await navigator.clipboard.writeText(waybill);
      setResiTersalin(true);
      toast.success(t("Nomor resi disalin!"));
      window.setTimeout(() => setResiTersalin(false), 2000);
    } catch {
      toast.error(t("Gagal menyalin nomor resi."));
    }
  }

  return (
    <div className="space-y-5">
      {typeof document !== "undefined" &&
        createPortal(
          <div ref={invoiceRef} className="invoice-cetak" aria-hidden="true">
            <header className="invoice-kop">
              <div>
                <strong>ZUGOCAM</strong>
                <div>OFFICIAL PRO GEAR</div>
                <p>
                  {STORE_CONTACT.address}
                  <br />
                  {STORE_CONTACT.email} · {STORE_CONTACT.phoneDisplay}
                </p>
              </div>
              <div className="invoice-meta">
                <h1>INVOICE</h1>
                <b>{order.orderNumber}</b>
                <div>{formatTanggal(order.createdAt)}</div>
                <div>Status: {order.status}</div>
              </div>
            </header>
            <div className="invoice-info">
              <section>
                <h2>Pembeli</h2>
                <b>{order.customerName}</b>
                <div>{order.customerEmail}</div>
                <div>{order.customerPhone}</div>
              </section>
              <section>
                <h2>Pengiriman</h2>
                <b>{order.shippingAddress.recipientName}</b>
                <div>{order.shippingAddress.phone}</div>
                <div>{barisAlamatLengkap}</div>
                <div>
                  Kurir: {infoKurirLabel ?? "-"}{" "}
                  {infoLayananLabel ? `(${infoLayananLabel})` : ""}
                </div>
                <div>Resi: {shipmentUtama?.waybillId ?? "-"}</div>
              </section>
            </div>
            <table className="invoice-tabel">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Jumlah</th>
                  <th>Harga satuan</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <b>{item.productName}</b>
                      <br />
                      <span>SKU: {item.productSku}</span>
                    </td>
                    <td>{item.quantity}</td>
                    <td>{formatRupiah(Number(item.unitPrice))}</td>
                    <td>{formatRupiah(Number(item.lineTotal))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="invoice-bawah">
              <div>
                <h2>Pembayaran</h2>
                <div>{labelMetodePembayaran(order.paymentMethod)}</div>
                {order.paymentStatus && (
                  <div>Status: {order.paymentStatus}</div>
                )}
                {order.customerNote && <p>Catatan: {order.customerNote}</p>}
              </div>
              <div className="invoice-total">
                <div>
                  <span>Subtotal</span>
                  <span>{formatRupiah(Number(order.subtotal))}</span>
                </div>
                {Number(order.discountTotal) !== 0 && (
                  <div>
                    <span>Diskon</span>
                    <span>− {formatRupiah(Number(order.discountTotal))}</span>
                  </div>
                )}
                <div>
                  <span>Ongkos kirim</span>
                  <span>{formatRupiah(Number(order.shippingTotal))}</span>
                </div>
                {Number(order.taxTotal) !== 0 && (
                  <div>
                    <span>Pajak</span>
                    <span>{formatRupiah(Number(order.taxTotal))}</span>
                  </div>
                )}
                <div className="invoice-grand">
                  <b>Total pembayaran</b>
                  <b>{formatRupiah(Number(order.grandTotal))}</b>
                </div>
              </div>
            </div>
            <footer>Terima kasih telah berbelanja di ZUGOCAM.</footer>
          </div>,
          document.body,
        )}
      <style jsx global>{`
        .invoice-cetak {
          position: fixed;
          left: -10000px;
          top: 0;
          width: 190mm;
          color: #171717;
          background: white;
          font:
            10pt/1.4 Arial,
            sans-serif;
        }
        .invoice-cetak * {
          box-sizing: border-box;
        }
        .invoice-kop,
        .invoice-info,
        .invoice-bawah {
          display: flex;
          justify-content: space-between;
          gap: 20px;
        }
        .invoice-kop {
          border-bottom: 2px solid #171717;
          padding-bottom: 12px;
        }
        .invoice-kop strong {
          font-size: 23pt;
          font-weight: 900;
        }
        .invoice-kop p {
          margin: 8px 0 0;
          font-size: 9pt;
        }
        .invoice-meta {
          text-align: right;
          overflow-wrap: anywhere;
        }
        .invoice-meta h1 {
          font-size: 19pt;
          margin: 0 0 6px;
        }
        .invoice-info {
          margin: 16px 0;
        }
        .invoice-info section {
          width: 50%;
          overflow-wrap: anywhere;
        }
        .invoice-cetak h2 {
          font-size: 9pt;
          text-transform: uppercase;
          margin: 0 0 5px;
        }
        .invoice-tabel {
          border-collapse: collapse;
          width: 100%;
          table-layout: fixed;
        }
        .invoice-tabel th,
        .invoice-tabel td {
          border-bottom: 1px solid #ccc;
          padding: 6px 4px;
          text-align: right;
          vertical-align: top;
          overflow-wrap: anywhere;
        }
        .invoice-tabel th:first-child,
        .invoice-tabel td:first-child {
          text-align: left;
          width: 46%;
        }
        .invoice-tabel th:nth-child(2) {
          width: 12%;
        }
        .invoice-tabel span {
          color: #555;
          font-size: 8pt;
        }
        .invoice-bawah {
          margin-top: 16px;
        }
        .invoice-bawah > div {
          width: 50%;
          overflow-wrap: anywhere;
        }
        .invoice-total > div {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 2px 0;
        }
        .invoice-grand {
          border-top: 1px solid #171717;
          margin-top: 5px;
          padding-top: 7px !important;
        }
        .invoice-cetak footer {
          border-top: 1px solid #ccc;
          margin-top: 20px;
          padding-top: 8px;
          font-size: 9pt;
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body > :not(.invoice-cetak) {
            display: none !important;
          }
          .invoice-cetak {
            position: absolute;
            top: 0;
            left: 0;
            zoom: var(--invoice-scale, 1);
          }
        }
      `}</style>
      {/* Header Invoice & Aksi Cetak */}
      <section className="rounded-none border border-[#E5E7EB] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#FFD400] px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#171717]">
              <T>{"INVOICE RESMI"}</T>
            </span>
            <span className="text-xs font-bold text-[#737373]">
              ZUGOCAM OFFICIAL PRO GEAR
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              const invoice = invoiceRef.current;
              if (invoice) {
                invoice.style.setProperty(
                  "--invoice-scale",
                  String(Math.min(1, 1000 / invoice.scrollHeight)),
                );
              }
              window.print();
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-3.5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#171717] hover:text-white print:hidden"
          >
            <Printer className="size-3.5" />
            <span>
              <T>{"Cetak / Simpan PDF Invoice"}</T>
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              <T>{"Nomor pesanan / Invoice"}</T>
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
                  <T>{"Pesanan Selesai — "}</T>
                  {itemBelumDiulas.length}
                  <T>{" Produk Menunggu Ulasanmu"}</T>
                </span>
              </p>
              <p className="mt-1 text-xs leading-5 text-[#525252]">
                <T>
                  {
                    "Bagikan pengalamanmu memakai gear dari ZUGOCAM untuk membantu fotografer lain."
                  }
                </T>
              </p>
            </div>

            <a
              href="#ulasan-pesanan"
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
            >
              <T>{"Beri Rating Sekarang"}</T>
            </a>
          </div>
        )}

        {pesananSelesai &&
          itemBisaDiulas.length > 0 &&
          itemBelumDiulas.length === 0 && (
            <div className="mt-5 flex items-center gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 print:hidden">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span>
                <T>
                  {
                    "Semua produk pada pesanan ini sudah kamu beri ulasan. Terima kasih!"
                  }
                </T>
              </span>
            </div>
          )}

        {bolehDibatalkan && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-none border border-amber-200 bg-amber-50 p-4">
            <div>
              <p className="text-sm font-bold text-amber-900">
                <T>{"Menunggu pembayaran"}</T>
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-800">
                <T>
                  {
                    "Pesanan belum dianggap lunas. Selesaikan pembayaran sebelum batas waktu agar pesanan segera diproses."
                  }
                </T>
              </p>
            </div>

            <Link
              href={`/pembayaran/${encodeURIComponent(order.orderNumber)}?dari=pesanan`}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
            >
              <T>{"Bayar Sekarang"}</T>
            </Link>
          </div>
        )}

        {pesananSelesai && itemBelumDiulas.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-none border border-[#171717] bg-[#FFFBEB] p-4 print:hidden">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-black uppercase text-[#171717]">
                <Star className="size-4 fill-[#FFD400] text-[#171717]" />
                <span>
                  <T>{"Pesanan Selesai — "}</T>
                  {itemBelumDiulas.length}
                  <T>{" Produk Menunggu Ulasanmu"}</T>
                </span>
              </p>
              <p className="mt-1 text-xs leading-5 text-[#525252]">
                <T>
                  {
                    "Bagikan pengalamanmu memakai gear dari ZUGOCAM untuk membantu fotografer lain."
                  }
                </T>
              </p>
            </div>

            <a
              href="#ulasan-pesanan"
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
            >
              <T>{"Beri Rating Sekarang"}</T>
            </a>
          </div>
        )}

        {pesananSelesai &&
          itemBisaDiulas.length > 0 &&
          itemBelumDiulas.length === 0 && (
            <div className="mt-5 flex items-center gap-2 rounded-none border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 print:hidden">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
              <span>
                <T>
                  {
                    "Semua produk pada pesanan ini sudah kamu beri ulasan. Terima kasih!"
                  }
                </T>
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
            <T>{"Batalkan pesanan"}</T>
          </button>
        )}

        {menungguKonfirmasi && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-bold text-red-800">
              <T>{"Batalkan pesanan ini?"}</T>
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              <T>{"Tindakan ini tidak dapat dibatalkan kembali."}</T>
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
                <T>{"Ya, batalkan"}</T>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenungguKonfirmasi(false);
                }}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-xs font-bold text-neutral-700"
              >
                <T>{"Kembali"}</T>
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
            <T>{"Produk pesanan"}</T>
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
                              <T>{"Diulas ("}</T>
                              {ulasanItem.rating}/5)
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
                              <span>
                                <T>{"Edit Ulasan"}</T>
                              </span>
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
                            <span>
                              <T>{"Beri Rating & Ulasan"}</T>
                            </span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-neutral-400">
                            <T>{"Produk tidak lagi aktif untuk diulas."}</T>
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
            <T>
              {
                "Form rating & ulasan produk aktif otomatis setelah status pesanan diselesaikan (COMPLETED)."
              }
            </T>
          </p>
        )}
      </section>

      {/* Informasi alamat. */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <MapPin className="size-5 text-neutral-500" />

          <h2 className="text-base font-extrabold text-neutral-950">
            <T>{"Alamat pengiriman"}</T>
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

      {/* Pelacakan & Pengiriman Biteship */}
      {(order.shipping || shipmentUtama) && (
        <section className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Truck className="size-5 text-neutral-700" />
              <h2 className="text-base font-extrabold text-neutral-950">
                <T>{"Pelacakan & Pengiriman"}</T>
              </h2>
            </div>

            {(shipmentUtama?.trackingId || shipmentUtama?.waybillId) && (
              <button
                type="button"
                disabled={trackingMutation.isPending}
                onClick={() => trackingMutation.mutate(shipmentUtama.id)}
                className="inline-flex h-8 items-center gap-1.5 border border-[#171717] bg-[#FFD400] px-3 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:opacity-50 print:hidden"
              >
                <RefreshCw
                  className={`size-3.5 ${trackingMutation.isPending ? "animate-spin" : ""}`}
                />
                <span>
                  <T>
                    {trackingMutation.isPending
                      ? "Memperbarui..."
                      : "Perbarui Tracking Biteship"}
                  </T>
                </span>
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-3 border border-[#E5E7EB] bg-[#F9FAFB] p-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                <T>{"Kurir & Layanan"}</T>
              </p>
              <p className="mt-1 text-xs font-bold text-neutral-900">
                {infoKurirLabel ?? "-"}{" "}
                {infoLayananLabel ? `(${infoLayananLabel})` : ""}
              </p>
              {order.shipping?.estimate && (
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  {order.shipping.estimate}
                </p>
              )}
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                <T>{"Nomor Resi / Status"}</T>
              </p>
              {shipmentUtama?.waybillId ? (
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="border border-[#171717] bg-white px-2 py-0.5 font-mono text-xs font-black text-[#171717]">
                    {shipmentUtama.waybillId}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void salinNomorResi(shipmentUtama.waybillId!)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-700 hover:text-neutral-950"
                  >
                    {resiTersalin ? (
                      <Check className="size-3 text-emerald-600" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                    <span>
                      <T>{resiTersalin ? "Tersalin" : "Salin"}</T>
                    </span>
                  </button>
                  {shipmentUtama.trackingUrl && (
                    <a
                      href={shipmentUtama.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline"
                    >
                      <span>
                        <T>{"Lacak di Kurir"}</T>
                      </span>
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-xs text-neutral-500">
                  <T>{"Nomor resi akan muncul setelah paket dikirim."}</T>
                </p>
              )}
            </div>
          </div>

          {shipmentUtama?.driverName && (
            <div className="mt-3 flex flex-wrap items-center gap-3 border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs text-neutral-600">
              <span className="font-bold text-neutral-900">
                <T>{"Kurir / Driver:"}</T> {shipmentUtama.driverName}
              </span>
              {shipmentUtama.driverPlateNumber && (
                <span>• {shipmentUtama.driverPlateNumber}</span>
              )}
              {shipmentUtama.driverPhone && (
                <span>• {shipmentUtama.driverPhone}</span>
              )}
            </div>
          )}

          {shipmentUtama && shipmentUtama.histories.length > 0 && (
            <div className="mt-4 space-y-2.5 border-t border-[#E5E7EB] pt-4">
              <p className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
                <T>{"Riwayat Perjalanan Paket"}</T>
              </p>
              <ol className="space-y-2.5">
                {shipmentUtama.histories.map((riwayat, index) => (
                  <li
                    key={riwayat.id}
                    className="flex items-start gap-3 text-xs"
                  >
                    <span
                      className={`mt-1 size-2 shrink-0 rounded-full ${
                        index === 0
                          ? "bg-[#FFD400] ring-2 ring-[#171717]"
                          : "bg-neutral-300"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-neutral-900">
                        {riwayat.description}
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-500">
                        {formatTanggal(riwayat.occurredAt)}
                        {riwayat.location ? ` • ${riwayat.location}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {/* Informasi pembayaran dan total. */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-neutral-500" />

          <h2 className="text-base font-extrabold text-neutral-950">
            <T>{"Ringkasan pembayaran"}</T>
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
            <span className="text-neutral-500">
              <T>{"Ongkos kirim"}</T>
            </span>

            <span className="font-semibold text-neutral-900">
              {formatRupiah(Number(order.shippingTotal))}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-neutral-500">
              <T>{"Metode pembayaran"}</T>
            </span>

            <span className="font-semibold text-neutral-900">
              {labelMetodePembayaran(order.paymentMethod)}
            </span>
          </div>

          <div className="flex justify-between gap-3 border-t border-dashed border-neutral-200 pt-4">
            <span className="text-sm font-bold text-neutral-900">
              <T>{"Total pembayaran"}</T>
            </span>

            <span className="text-xl font-extrabold tabular-nums text-neutral-950">
              {formatRupiah(Number(order.grandTotal))}
            </span>
          </div>
        </div>

        {order.customerNote && (
          <div className="mt-5 rounded-xl bg-neutral-50 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              <T>{"Catatan pesanan"}</T>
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
          <T>{"Kembali ke pesanan saya"}</T>
        </Link>

        <p className="flex items-center gap-1.5 text-[10px] text-neutral-400">
          <Truck className="size-3.5" />
          <T>{"Informasi pengiriman akan diperbarui toko."}</T>
        </p>
      </div>

      <ModalFormUlasan
        target={targetUlasan}
        onTutup={() => setTargetUlasan(null)}
      />
    </div>
  );
}

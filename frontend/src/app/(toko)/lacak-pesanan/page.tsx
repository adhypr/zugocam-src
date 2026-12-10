"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Package,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { toast } from "sonner";

import { StatusPesanan } from "@/components/pesanan/status-pesanan";
import { usePenggunaAktif } from "@/features/autentikasi/autentikasi.hooks";
import { useDaftarPesanan } from "@/features/pesanan/pesanan.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

// Halaman akses detail pesanan berdasarkan nomor pesanan.
export default function HalamanLacakPesanan() {
  const { t } = useBahasa();

  const router = useRouter();
  const { data: penggunaAktif } = usePenggunaAktif();
  const daftarPesananQuery = useDaftarPesanan(1, 5, Boolean(penggunaAktif));

  const [orderReference, setOrderReference] = useState("");

  // Mengarahkan pelanggan ke detail pesanan.
  function cariPesanan() {
    const reference = orderReference.trim();

    if (!reference) {
      toast.error(t("Masukkan nomor pesanan terlebih dahulu."));
      return;
    }

    if (reference.length > 40) {
      toast.error(t("Nomor pesanan tidak valid."));
      return;
    }

    router.push(`/pesanan/${encodeURIComponent(reference)}`);
  }

  return (
    <main className="min-h-[75vh] bg-neutral-50">
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 hover:text-neutral-950"
          >
            <ArrowLeft className="size-4" />
            <T>{"Kembali ke toko"}</T>
          </Link>

          <div className="mt-7 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-400 text-neutral-950">
              <ClipboardList className="size-5" />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                ORDER INFORMATION
              </p>

              <h1 className="mt-1 text-3xl font-extrabold text-neutral-950">
                <T>{"Lacak pesanan"}</T>
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex size-12 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
            <Search className="size-6" />
          </div>

          <h2 className="mt-5 text-xl font-extrabold text-neutral-950">
            <T>{"Temukan detail pesananmu"}</T>
          </h2>

          <p className="mt-2 text-sm leading-7 text-neutral-500">
            <T>
              {
                "Masukkan nomor pesanan untuk membuka halaman detail transaksi dan melihat status terbaru yang tersedia."
              }
            </T>
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              cariPesanan();
            }}
            className="mt-6 space-y-3"
          >
            <label className="block space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Nomor pesanan"}</T>
              </span>

              <input
                value={orderReference}
                onChange={(event) => {
                  setOrderReference(event.target.value);
                }}
                required
                maxLength={40}
                placeholder={t("Contoh: ZGO-...")}
                className="h-12 w-full rounded-xl border border-neutral-200 px-4 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10"
              />
            </label>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300"
            >
              <T>{"Lihat pesanan"}</T>
              <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="mt-6 flex items-start gap-3 rounded-xl bg-neutral-50 p-4">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-neutral-500" />

            <p className="text-[11px] leading-5 text-neutral-500">
              <T>
                {
                  "Demi keamanan data, detail pesanan hanya dapat diakses oleh akun yang memiliki transaksi tersebut. Silakan login dengan akun yang digunakan saat checkout."
                }
              </T>
            </p>
          </div>

          <div className="mt-5 border-t border-neutral-100 pt-5 text-center">
            <p className="text-xs text-neutral-500">
              <T>{"Ingin melihat semua transaksi?"}</T>
            </p>

            <Link
              href="/pesanan"
              className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-neutral-800 hover:text-yellow-800"
            >
              <T>{"Buka pesanan saya"}</T>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {penggunaAktif && (
          <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Truck className="size-4 text-neutral-800" />
                <h3 className="text-sm font-extrabold text-neutral-950">
                  <T>{"Pesanan Terbarumu"}</T>
                </h3>
              </div>

              <Link
                href="/akun/pesanan-saya"
                className="text-xs font-bold text-yellow-800 hover:underline"
              >
                <T>{"Lihat semua"}</T>
              </Link>
            </div>

            {daftarPesananQuery.isLoading ? (
              <div className="mt-4 space-y-2.5">
                <div className="h-16 animate-pulse rounded-xl bg-neutral-100" />
                <div className="h-16 animate-pulse rounded-xl bg-neutral-100" />
              </div>
            ) : (daftarPesananQuery.data?.data?.length ?? 0) === 0 ? (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-neutral-50 p-4 text-xs text-neutral-500">
                <Package className="size-4 shrink-0 text-neutral-400" />
                <span>
                  <T>{"Belum ada pesanan pada akun ini."}</T>
                </span>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {(daftarPesananQuery.data?.data ?? []).map((order) => {
                  const shipmentUtama = order.shipments?.[0];
                  return (
                    <Link
                      key={order.id}
                      href={`/pesanan/${encodeURIComponent(order.orderNumber)}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-3.5 transition hover:border-neutral-900 hover:bg-neutral-50"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="font-mono text-xs font-black text-neutral-950">
                          {order.orderNumber}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500">
                          <span className="font-semibold text-neutral-800">
                            {formatRupiah(Number(order.grandTotal))}
                          </span>
                          {shipmentUtama?.waybillId ? (
                            <span className="inline-flex items-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-neutral-700">
                              <Truck className="size-3" />
                              {shipmentUtama.courierName ??
                                shipmentUtama.courierCompany}
                              : {shipmentUtama.waybillId}
                            </span>
                          ) : order.shipping?.courierName ? (
                            <span className="text-[11px] text-neutral-500">
                              • {order.shipping.courierName}{" "}
                              {order.shipping.serviceName ?? ""}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <StatusPesanan status={order.status} />
                        <ArrowRight className="size-4 text-neutral-400" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

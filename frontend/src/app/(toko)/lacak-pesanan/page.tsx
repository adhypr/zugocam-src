"use client";

import {
  useState,
} from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Search,
  ShieldCheck,
} from "lucide-react";

import { toast } from "sonner";

// Halaman akses detail pesanan berdasarkan nomor pesanan.
export default function HalamanLacakPesanan() {
  const router = useRouter();

  const [orderReference, setOrderReference] =
    useState("");

  // Mengarahkan pelanggan ke detail pesanan.
  function cariPesanan() {
    const reference = orderReference.trim();

    if (!reference) {
      toast.error("Masukkan nomor pesanan terlebih dahulu.");
      return;
    }

    if (reference.length > 40) {
      toast.error("Nomor pesanan tidak valid.");
      return;
    }

    router.push(
      `/pesanan/${encodeURIComponent(reference)}`,
    );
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
            Kembali ke toko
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
                Lacak pesanan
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
            Temukan detail pesananmu
          </h2>

          <p className="mt-2 text-sm leading-7 text-neutral-500">
            Masukkan nomor pesanan untuk membuka halaman
            detail transaksi dan melihat status terbaru
            yang tersedia.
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
                Nomor pesanan
              </span>

              <input
                value={orderReference}
                onChange={(event) => {
                  setOrderReference(event.target.value);
                }}
                required
                maxLength={40}
                placeholder="Contoh: ZGO-..."
                className="h-12 w-full rounded-xl border border-neutral-200 px-4 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10"
              />
            </label>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300"
            >
              Lihat pesanan
              <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="mt-6 flex items-start gap-3 rounded-xl bg-neutral-50 p-4">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-neutral-500" />

            <p className="text-[11px] leading-5 text-neutral-500">
              Demi keamanan data, detail pesanan hanya
              dapat diakses oleh akun yang memiliki
              transaksi tersebut. Silakan login dengan
              akun yang digunakan saat checkout.
            </p>
          </div>

          <div className="mt-5 border-t border-neutral-100 pt-5 text-center">
            <p className="text-xs text-neutral-500">
              Ingin melihat semua transaksi?
            </p>

            <Link
              href="/pesanan"
              className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-neutral-800 hover:text-yellow-800"
            >
              Buka pesanan saya
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

"use client";
import { T } from "@/i18n/text";

import Link from "next/link";

import { ArrowLeft, ClipboardList } from "lucide-react";

import { DaftarPesanan } from "@/components/pesanan/daftar-pesanan";

// Halaman riwayat pesanan pelanggan.
export default function HalamanPesanan() {
  return (
    <main className="min-h-screen bg-neutral-50">
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft className="size-4" />
            <T>{"Kembali ke toko"}</T>
          </Link>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-400 text-neutral-950">
              <ClipboardList className="size-5" />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                Customer account
              </p>

              <h1 className="mt-1 text-2xl font-extrabold text-neutral-950 sm:text-3xl">
                <T>{"Pesanan saya"}</T>
              </h1>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <DaftarPesanan />
      </section>
    </main>
  );
}

import { T } from "@/i18n/text";

import Link from "next/link";

import { ArrowLeft, ArrowRight, Clock3, Tag } from "lucide-react";

// Halaman Flash Sale.
export default function HalamanFlashSale() {
  return (
    <main className="min-h-screen bg-neutral-50">
      <section className="overflow-hidden bg-neutral-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 transition hover:text-white"
          >
            <ArrowLeft className="size-4" />
            <T>{"Kembali ke toko"}</T>
          </Link>

          <div className="mt-10 flex size-14 items-center justify-center rounded-2xl bg-yellow-400 text-neutral-950">
            <Tag className="size-7" />
          </div>

          <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-yellow-300">
            ZUGOCAM SPECIAL DEALS
          </p>

          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
            Flash Sale
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-neutral-300">
            <T>
              {
                "Halaman khusus untuk informasi promo dan penawaran produk Zugocam."
              }
            </T>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-neutral-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-800">
            <Clock3 className="size-8" />
          </div>

          <h2 className="mt-5 text-xl font-extrabold text-neutral-950">
            <T>{"Program Flash Sale sedang disiapkan"}</T>
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-neutral-500">
            <T>
              {
                "Halaman ini belum terhubung ke data promosi aktif. Informasi harga promo, periode, kuota, dan ketentuan akan ditampilkan setelah modul promosi diintegrasikan."
              }
            </T>
          </p>

          <Link
            href="/produk"
            className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 transition hover:bg-yellow-300"
          >
            <T>{"Jelajahi katalog produk"}</T>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

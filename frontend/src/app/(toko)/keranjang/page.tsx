import Link from "next/link";

import { ArrowLeft, ShoppingBag } from "lucide-react";

import { KontenKeranjang } from "@/components/keranjang/konten-keranjang";

// Halaman keranjang pelanggan.
export default function HalamanKeranjang() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Link
            href="/produk"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft className="size-4" />
            Lanjut belanja
          </Link>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-400 text-neutral-950">
              <ShoppingBag className="size-5" />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                Zugocam shopping
              </p>

              <h1 className="mt-1 text-2xl font-extrabold text-neutral-950 sm:text-3xl">
                Keranjang belanja
              </h1>
            </div>
          </div>
        </div>
      </section>

      <KontenKeranjang />
    </div>
  );
}

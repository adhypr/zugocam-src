import type { Metadata } from "next";
import { Suspense } from "react";

import { DaftarProduk } from "@/components/produk/daftar-produk";

export const metadata: Metadata = {
  title: "Katalog Produk",
  description:
    "Jelajahi koleksi kamera, lensa, drone, dan perlengkapan fotografi ZUGOCAM.",
};

function LoadingKatalog() {
  return (
    <div className="container-zugocam py-16">
      <div className="h-8 w-72 animate-pulse rounded-lg bg-[#F4F5F7]" />

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-2xl bg-[#F4F5F7]"
          />
        ))}
      </div>
    </div>
  );
}

export default function ProdukPage() {
  return (
    <section>
      <div className="border-b border-[#E5E7EB] bg-[#FFD400]">
        <div className="container-zugocam py-12 md:py-16">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#715B00]">
            Photography Equipment Store
          </p>

          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight text-[#171717] md:text-6xl">
            <span className="block">Explore Our</span>
            <span className="block">Camera Collection.</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#171717]/70 md:text-base">
            Temukan berbagai kamera, lensa, dan perlengkapan
            fotografi untuk setiap kebutuhan kreatifmu.
          </p>
        </div>
      </div>

      <Suspense fallback={<LoadingKatalog />}>
        <DaftarProduk />
      </Suspense>
    </section>
  );
}

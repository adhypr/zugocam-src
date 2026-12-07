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
    <div className="bg-[#F7F8FA] py-10">
      <div className="container-zugocam">
        <div className="h-24 animate-pulse rounded-none bg-white" />

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-none bg-white"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProdukPage() {
  return (
    <Suspense fallback={<LoadingKatalog />}>
      <DaftarProduk />
    </Suspense>
  );
}

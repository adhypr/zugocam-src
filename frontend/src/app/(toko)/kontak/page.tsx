import { T } from "@/i18n/text";

import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";

import { ChevronRight, Home } from "lucide-react";

import { InformasiKontak } from "@/components/informasi/informasi-kontak";

export const metadata: Metadata = {
  title: "Hubungi Kami | ZUGOCAM",
  description:
    "Hubungi tim ZUGOCAM melalui WhatsApp, email, telepon, atau kunjungi lokasi toko kami untuk konsultasi kamera dan bantuan pesanan.",
};

/**
 * Halaman kontak resmi ZUGOCAM dengan layout dua kolom,
 * form kirim pesan WhatsApp, dan placement peta lokasi toko.
 */
export default function HalamanKontak() {
  return (
    <div className="w-full bg-white">
      <section className="bg-[#171717] px-4 py-12 text-white md:py-14">
        <div className="container-zugocam">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-gray-400"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#FFD400]"
            >
              <Home size={13} />
              <span>
                <T>{"Beranda"}</T>
              </span>
            </Link>
            <ChevronRight size={13} />
            <Link
              href="/pusat-bantuan"
              className="transition-colors hover:text-[#FFD400]"
            >
              <T>{"Pusat Bantuan"}</T>
            </Link>
            <ChevronRight size={13} />
            <span className="text-gray-200">
              <T>{"Kontak"}</T>
            </span>
          </nav>

          <p className="mb-2 text-[11px] font-black uppercase tracking-widest text-[#FFD400]">
            <T>{"HUBUNGI KAMI"}</T>
          </p>

          <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-[42px]">
            <T>{"Ada pertanyaan?"}</T>
            <T> </T>
            <span className="text-[#FFD400]">
              <T>{"Kami siap bantu."}</T>
            </span>
          </h1>

          <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            <T>
              {
                "Mau tanya stok kamera, ketersediaan lensa, atau status pesanan? Hubungi kami lewat WhatsApp untuk respon tercepat, atau kirim pesan lewat form di bawah."
              }
            </T>
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div className="container-zugocam py-12 text-xs text-[#737987]">
            <T>{"Memuat informasi kontak..."}</T>
          </div>
        }
      >
        <InformasiKontak />
      </Suspense>
    </div>
  );
}

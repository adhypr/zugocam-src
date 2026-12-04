import Link from "next/link";

import { InformasiKontak } from "@/components/informasi/informasi-kontak";

/**
 * Halaman kontak resmi ZUGOCAM dengan layout dua kolom,
 * form kirim pesan WhatsApp, dan placement peta lokasi toko.
 */
export default function HalamanKontak() {
  return (
    <div className="w-full bg-white">
      <section className="bg-[#171717] px-4 py-14 text-white md:py-16">
        <div className="mx-auto max-w-5xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-gray-400"
          >
            <Link href="/" className="transition-colors hover:text-[#FFD400]">
              Beranda
            </Link>
            <span>/</span>
            <span className="text-gray-200">Kontak</span>
          </nav>

          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FFD400]">
            HUBUNGI KAMI
          </p>

          <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-[42px]">
            Ada pertanyaan?{" "}
            <span className="text-[#FFD400]">Kami siap bantu.</span>
          </h1>

          <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            Mau tanya stok kamera, pre-order lensa, atau status pesanan? Hubungi
            kami lewat WhatsApp untuk respon tercepat, atau kirim pesan lewat
            form di bawah.
          </p>
        </div>
      </section>

      <InformasiKontak />
    </div>
  );
}

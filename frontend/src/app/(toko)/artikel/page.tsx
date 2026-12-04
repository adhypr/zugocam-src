import Link from "next/link";

import { DaftarArtikel } from "@/components/artikel/daftar-artikel";

/**
 * Halaman daftar artikel ZUGOCAM dengan hero banner editorial,
 * filter kategori & pencarian, serta paginasi 10 artikel per halaman.
 */
export default function HalamanArtikel() {
  return (
    <div className="w-full bg-[#F4F5F7] pb-16">
      <section className="border-b-4 border-[#FFD400] bg-[#171717] px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-gray-400"
          >
            <Link href="/" className="transition-colors hover:text-[#FFD400]">
              Beranda
            </Link>
            <span>/</span>
            <span className="font-semibold text-gray-200">
              Artikel &amp; Panduan
            </span>
          </nav>

          <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#FFD400]">
            ZUGOCAM EDITORIAL
          </p>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Artikel, Review Gear &amp;{" "}
            <span className="text-[#FFD400]">Panduan Foto</span>
          </h1>

          <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            Panduan memilih kamera, tips lensa, perawatan gear di iklim tropis,
            hingga pengumuman promo resmi dari tim ZUGOCAM.
          </p>
        </div>
      </section>

      <DaftarArtikel />
    </div>
  );
}

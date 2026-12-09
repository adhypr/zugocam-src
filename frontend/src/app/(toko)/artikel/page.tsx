import { T } from "@/i18n/text";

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
              <T>{"Beranda"}</T>
            </Link>
            <span>/</span>
            <span className="font-semibold text-gray-200">
              <T>{"Artikel & Panduan"}</T>
            </span>
          </nav>

          <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#FFD400]">
            ZUGOCAM EDITORIAL
          </p>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            <T>{"Artikel, Review Gear &"}</T>
            <T> </T>
            <span className="text-[#FFD400]">
              <T>{"Panduan Foto"}</T>
            </span>
          </h1>

          <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            <T>
              {
                "Panduan memilih kamera, tips lensa, perawatan gear di iklim tropis, hingga pengumuman promo resmi dari tim ZUGOCAM."
              }
            </T>
          </p>
        </div>
      </section>

      <DaftarArtikel />
    </div>
  );
}

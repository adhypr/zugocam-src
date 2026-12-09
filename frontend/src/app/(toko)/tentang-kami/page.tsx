import { T } from "@/i18n/text";

import Link from "next/link";

import { KontenTentangKami } from "@/components/informasi/konten-tentang-kami";

/**
 * Halaman Tentang Kami ZUGOCAM dengan hero banner gelap, statistik toko,
 * cerita brand, keunggulan layanan, dan ajakan belanja.
 */
export default function HalamanTentangKami() {
  return (
    <div className="w-full bg-white">
      <section className="bg-[#171717] px-4 py-14 text-white md:py-16">
        <div className="mx-auto max-w-5xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-gray-400"
          >
            <Link href="/" className="transition-colors hover:text-[#FFD400]">
              <T>{"Beranda"}</T>
            </Link>
            <span>/</span>
            <span className="text-gray-200">
              <T>{"Tentang ZUGOCAM"}</T>
            </span>
          </nav>

          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FFD400]">
            <T>{"TENTANG ZUGOCAM"}</T>
          </p>

          <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-[42px]">
            <T>{"Fotografimu, "}</T>
            <span className="text-[#FFD400]">
              <T>{"prioritas"}</T>
            </span>
            <T>{" kami."}</T>
          </h1>

          <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            <T>
              {
                "ZUGOCAM adalah toko kamera & perlengkapan fotografi terpercaya di Indonesia untuk kamera mirrorless, DSLR, lensa prime, drone, hingga perlengkapan studio — semuanya 100% original bergaransi resmi, dikemas aman, dan dikirim cepat ke seluruh nusantara."
              }
            </T>
          </p>
        </div>
      </section>

      <KontenTentangKami />
    </div>
  );
}

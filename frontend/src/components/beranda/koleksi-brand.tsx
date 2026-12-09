import { T } from "@/i18n/text";

import Link from "next/link";

import { ArrowRight } from "lucide-react";

const daftarBrandUnggulan = [
  {
    nama: "SONY",
    subjudul: "Alpha Mirrorless & G-Master",
    tema: "bg-[#FFD400] text-[#171717] border-[#171717]",
    tagClass: "bg-[#171717] text-[#FFD400]",
  },
  {
    nama: "CANON",
    subjudul: "EOS R System & L Series",
    tema: "bg-[#171717] text-white border-[#171717]",
    tagClass: "bg-[#FFD400] text-[#171717]",
  },
  {
    nama: "FUJIFILM",
    subjudul: "X Series & Film Simulation",
    tema: "bg-[#FFD400] text-[#171717] border-[#171717]",
    tagClass: "bg-[#171717] text-[#FFD400]",
  },
  {
    nama: "NIKON",
    subjudul: "Z Mount & Nikkor Optics",
    tema: "bg-[#171717] text-white border-[#171717]",
    tagClass: "bg-[#FFD400] text-[#171717]",
  },
  {
    nama: "DJI",
    subjudul: "Mavic Drone & Osmo Gimbal",
    tema: "bg-[#FFD400] text-[#171717] border-[#171717]",
    tagClass: "bg-[#171717] text-[#FFD400]",
  },
  {
    nama: "SIGMA",
    subjudul: "Art & Contemporary Lens",
    tema: "bg-[#171717] text-white border-[#171717]",
    tagClass: "bg-[#FFD400] text-[#171717]",
  },
] as const;

export function KoleksiBrand() {
  return (
    <section className="container-zugocam mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 rounded-none bg-[#FFD400]" />
          <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
            <T>{"Koleksi Unggulan"}</T>
          </h2>
        </div>

        <Link
          href="/produk"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] transition-colors hover:text-[#9A7D00]"
        >
          <span>
            <T>{"Lihat Semua Koleksi"}</T>
          </span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {daftarBrandUnggulan.map((brand) => (
          <Link
            key={brand.nama}
            href={`/produk?brand=${encodeURIComponent(brand.nama)}`}
            className={`group flex min-h-24 flex-col justify-between rounded-none border p-4 shadow-[4px_4px_0px_0px_#171717] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717] ${brand.tema}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-lg font-black italic tracking-tight">
                <T>{brand.nama}</T>
                <sup className="ml-0.5 text-[9px] not-italic">®</sup>
              </span>
              <span
                className={`flex size-6 items-center justify-center rounded-none transition-transform group-hover:translate-x-0.5 ${brand.tagClass}`}
              >
                <ArrowRight size={12} />
              </span>
            </div>

            <p className="mt-2 truncate text-[10px] font-bold opacity-80">
              <T>{brand.subjudul}</T>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

import Link from "next/link";

import {
  Aperture,
  Camera,
  Drone,
  Package,
  ArrowUpRight,
} from "lucide-react";

import type {
  Kategori,
} from "@/features/kategori/kategori.types";

// Properti kartu kategori.
interface KartuKategoriProps {
  readonly kategori: Kategori;
}

// Memilih ikon berdasarkan slug kategori.
function pilihIkon(slug: string) {
  const nama = slug.toLowerCase();

  if (nama.includes("drone")) {
    return Drone;
  }

  if (nama.includes("lensa")) {
    return Aperture;
  }

  if (
    nama.includes("kamera") ||
    nama.includes("camera")
  ) {
    return Camera;
  }

  return Package;
}

// Kartu kategori produk.
export function KartuKategori({
  kategori,
}: KartuKategoriProps) {
  const Icon = pilihIkon(kategori.slug);

  return (
    <Link
      href={`/produk?kategori=${encodeURIComponent(kategori.slug)}`}
      aria-label={`Lihat produk kategori ${kategori.name}`}
      className="group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#FFD400] hover:shadow-xl hover:shadow-black/4"
    >
      <div className="absolute -right-12 -top-12 size-36 rounded-full bg-[#FFD400]/10 transition-transform duration-300 group-hover:scale-125" />

      <div className="relative flex items-start justify-between">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-[#FFD400] text-[#171717] transition-transform duration-300 group-hover:rotate-[-5deg]">
          <Icon size={29} strokeWidth={1.8} />
        </span>

        <span className="flex size-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#737987] transition-all group-hover:border-[#171717] group-hover:bg-[#171717] group-hover:text-white">
          <ArrowUpRight size={17} />
        </span>
      </div>

      <div className="relative mt-auto pt-8">
        <h3 className="text-lg font-bold tracking-tight text-[#171717] transition-colors group-hover:text-[#9A7900]">
          {kategori.name}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#737987]">
          {kategori.description ??
            "Jelajahi koleksi produk pilihan ZUGOCAM."}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-4">
          <span className="text-xs font-semibold text-[#737987]">
            Koleksi Produk
          </span>

          <span className="rounded-full bg-[#FFF7CC] px-3 py-1 text-xs font-bold text-[#806500]">
            {kategori.productsCount} Produk
          </span>
        </div>
      </div>
    </Link>
  );
}

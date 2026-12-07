"use client";

import Link from "next/link";

import {
  Aperture,
  ArrowRight,
  Camera,
  Film,
  Grid2X2,
  Package,
  Plane,
  Video,
} from "lucide-react";

import { useDaftarKategori } from "@/features/kategori/kategori.hooks";

interface ItemKategoriVisual {
  readonly nama: string;
  readonly slug: string;
  readonly href: string;
}

const kategoriDefault: readonly ItemKategoriVisual[] = [
  {
    nama: "Mirrorless",
    slug: "kamera-mirrorless",
    href: "/produk?kategori=kamera-mirrorless",
  },
  {
    nama: "Kamera DSLR",
    slug: "kamera-dslr",
    href: "/produk?kategori=kamera-dslr",
  },
  { nama: "Lensa", slug: "lensa", href: "/produk?kategori=lensa" },
  { nama: "Drone", slug: "drone", href: "/produk?kategori=drone" },
  {
    nama: "Action Cam",
    slug: "action-camera",
    href: "/produk?kategori=action-camera",
  },
  { nama: "Aksesori", slug: "aksesori", href: "/produk?kategori=aksesori" },
];

function pilihIkonKategori(slug: string, nama: string) {
  const teks = `${slug} ${nama}`.toLowerCase();

  if (teks.includes("lensa") || teks.includes("lens")) return Aperture;
  if (teks.includes("drone") || teks.includes("aerial")) return Plane;
  if (teks.includes("video") || teks.includes("action")) return Video;
  if (teks.includes("studio") || teks.includes("aksesori")) return Package;
  if (teks.includes("film") || teks.includes("pocket")) return Film;
  return Camera;
}

export function JelajahiKategori() {
  const kategoriQuery = useDaftarKategori({
    limit: 6,
    sort: "name_asc",
  });

  const kategoriBackend = kategoriQuery.data?.data ?? [];

  const daftarTampil: ItemKategoriVisual[] =
    kategoriBackend.length > 0
      ? kategoriBackend.slice(0, 6).map((item) => ({
          nama: item.name,
          slug: item.slug,
          href: `/produk?kategori=${encodeURIComponent(item.slug)}`,
        }))
      : [...kategoriDefault];

  return (
    <section className="container-zugocam mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 rounded-none bg-[#FFD400]" />
          <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
            Jelajahi Kategori
          </h2>
        </div>

        <Link
          href="/kategori"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] transition-colors hover:text-[#9A7D00]"
        >
          <span>Lihat Semua Kategori</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {daftarTampil.map((item, idx) => {
          const Icon = pilihIkonKategori(item.slug, item.nama);
          const isPertama = idx === 0;

          return (
            <Link
              key={item.slug}
              href={item.href}
              className={`group flex flex-col items-center justify-center gap-2 rounded-none border px-3 py-4 text-center transition-all duration-150 ${
                isPertama
                  ? "border-[#FFD400] bg-[#FFD400] text-[#171717] shadow-2xs"
                  : "border-[#E5E7EB] bg-white text-[#171717] hover:border-[#FFD400] hover:bg-[#FFFBEB]"
              }`}
            >
              <Icon
                size={28}
                strokeWidth={1.7}
                className="transition-transform group-hover:scale-105"
              />
              <span className="line-clamp-1 text-[11px] font-black uppercase tracking-wide">
                {item.nama}
              </span>
            </Link>
          );
        })}

        <Link
          href="/kategori"
          className="group flex flex-col items-center justify-center gap-2 rounded-none border border-[#E5E7EB] bg-white px-3 py-4 text-center text-[#171717] transition-all duration-150 hover:border-[#FFD400] hover:bg-[#FFFBEB]"
        >
          <Grid2X2
            size={28}
            strokeWidth={1.7}
            className="transition-transform group-hover:scale-105"
          />
          <span className="text-[11px] font-black uppercase tracking-wide">
            Semua Kategori
          </span>
        </Link>
      </div>
    </section>
  );
}

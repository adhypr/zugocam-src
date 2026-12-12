"use client";
import { T } from "@/i18n/text";

import Link from "next/link";
import type { CSSProperties } from "react";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";
import type { NamaIkonZugocam } from "@/components/ui/ikon-zugocam";

import { ArrowRight } from "lucide-react";

import { useDaftarKategori } from "@/features/kategori/kategori.hooks";

interface ItemKategoriVisual {
  readonly nama: string;
  readonly slug: string;
  readonly href: string;
}

interface JelajahiKategoriProps {
  readonly activeSlug?: string;
  readonly showHeader?: boolean;
  readonly onSelectCategory?: (slug: string) => void;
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

function pilihIkonKategori(slug: string, nama: string): NamaIkonZugocam {
  const teks = `${slug} ${nama}`.toLowerCase();

  if (teks.includes("lensa") || teks.includes("lens")) return "lensa";
  if (teks.includes("drone") || teks.includes("aerial")) return "drone";
  if (teks.includes("video") || teks.includes("action")) return "kamera";
  if (
    teks.includes("studio") ||
    teks.includes("aksesori") ||
    teks.includes("accessor") ||
    teks.includes("tripod")
  )
    return "aksesori";
  if (teks.includes("film") || teks.includes("pocket")) return "kamera";
  return "kamera";
}

export function JelajahiKategori({
  activeSlug,
  showHeader = true,
  onSelectCategory,
}: JelajahiKategoriProps) {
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

  const isCallbackMode = typeof onSelectCategory === "function";
  const allActive = activeSlug !== undefined && activeSlug === "";

  return (
    <section
      className={
        showHeader ? "container-zugocam mt-8" : "container-zugocam mt-5"
      }
    >
      {showHeader && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 rounded-none bg-[#FFD400]" />
            <h2 className="text-base font-black uppercase tracking-wide text-[#171717] sm:text-lg">
              <T>{"Jelajahi Kategori"}</T>
            </h2>
          </div>

          <Link
            href="/kategori"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171717] transition-colors hover:text-[#9A7D00]"
          >
            <span>
              <T>{"Lihat Semua Kategori"}</T>
            </span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-[repeat(var(--jumlah-kartu-kategori),minmax(0,1fr))]"
        style={
          {
            "--jumlah-kartu-kategori": daftarTampil.length + 1,
          } as CSSProperties
        }
      >
        {daftarTampil.map((item, idx) => {
          const ikon = pilihIkonKategori(item.slug, item.nama);
          const isAktif =
            activeSlug !== undefined ? activeSlug === item.slug : idx === 0;

          const cardClass = `group flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] px-3 py-4 text-center shadow-[4px_4px_0px_0px_#171717] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717] ${
            isAktif
              ? "bg-[#FFD400] text-[#171717]"
              : "bg-white text-[#171717] hover:bg-[#FFFBEB]"
          }`;

          if (isCallbackMode) {
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelectCategory(item.slug)}
                className={cardClass}
              >
                <IkonZugocam
                  nama={ikon}
                  ukuran={56}
                  className="transition-transform group-hover:scale-105"
                />
                <span className="line-clamp-1 text-[11px] font-black uppercase tracking-wide">
                  {item.nama}
                </span>
              </button>
            );
          }

          return (
            <Link key={item.slug} href={item.href} className={cardClass}>
              <IkonZugocam
                nama={ikon}
                ukuran={56}
                className="transition-transform group-hover:scale-105"
              />
              <span className="line-clamp-1 text-[11px] font-black uppercase tracking-wide">
                {item.nama}
              </span>
            </Link>
          );
        })}

        {isCallbackMode ? (
          <button
            type="button"
            onClick={() => onSelectCategory("")}
            className={`group flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] px-3 py-4 text-center shadow-[4px_4px_0px_0px_#171717] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717] ${
              allActive
                ? "bg-[#FFD400] text-[#171717]"
                : "bg-white text-[#171717] hover:bg-[#FFFBEB]"
            }`}
          >
            <IkonZugocam
              nama="produkAsli"
              ukuran={56}
              className="transition-transform group-hover:scale-105"
            />
            <span className="text-[11px] font-black uppercase tracking-wide">
              <T>{"Semua Kategori"}</T>
            </span>
          </button>
        ) : (
          <Link
            href="/kategori"
            className="group flex flex-col items-center justify-center gap-2 rounded-none border border-[#171717] bg-white px-3 py-4 text-center text-[#171717] shadow-[4px_4px_0px_0px_#171717] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFBEB] hover:shadow-[6px_6px_0px_0px_#171717]"
          >
            <IkonZugocam
              nama="produkAsli"
              ukuran={56}
              className="transition-transform group-hover:scale-105"
            />
            <span className="text-[11px] font-black uppercase tracking-wide">
              <T>{"Semua Kategori"}</T>
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}

"use client";
import { T } from "@/i18n/text";

import Image from "next/image";
import Link from "next/link";
import { Aperture, ArrowRight, Camera, Package, Plane } from "lucide-react";

import type { Kategori } from "@/features/kategori/kategori.types";

interface KartuKategoriProps {
  readonly kategori: Kategori;
  readonly previewImageUrl?: string | null;
  readonly aktif?: boolean;
  readonly onPilih?: (slug: string) => void;
}

function pilihIkon(slug: string) {
  const nama = slug.toLowerCase();

  if (nama.includes("drone")) {
    return Plane;
  }

  if (nama.includes("lensa") || nama.includes("lens")) {
    return Aperture;
  }

  if (nama.includes("kamera") || nama.includes("camera")) {
    return Camera;
  }

  return Package;
}

export function KartuKategori({
  kategori,
  previewImageUrl = null,
  aktif = false,
  onPilih,
}: KartuKategoriProps) {
  const Icon = pilihIkon(kategori.slug);
  const gambarPreview = previewImageUrl ?? kategori.imageUrl;
  const hrefKatalog = `/produk?kategori=${encodeURIComponent(kategori.slug)}`;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={aktif}
      onClick={() => onPilih?.(kategori.slug)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPilih?.(kategori.slug);
        }
      }}
      className={`group relative flex cursor-pointer flex-col justify-between rounded-none border border-[#171717] p-4 text-left shadow-[4px_4px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_#171717] ${
        aktif ? "bg-[#FFFDF2] ring-2 ring-[#FFD400]" : "bg-white"
      }`}
    >
      {/* Indikator aktif di sudut kanan atas */}
      {aktif && (
        <span className="absolute right-0 top-0 bg-[#FFD400] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#171717]">
          <T>{"Dipilih"}</T>
        </span>
      )}

      <div>
        <div className="flex items-start gap-3.5">
          {/* Thumbnail Produk Asli atau Ikon Kategori */}
          <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-none border border-[#E5E7EB] bg-[#F9FAFB]">
            {gambarPreview ? (
              <Image
                src={gambarPreview}
                alt={kategori.name}
                fill
                sizes="64px"
                unoptimized
                className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <span className="flex size-full items-center justify-center bg-[#FFD400] text-[#171717]">
                <Icon size={24} strokeWidth={1.8} />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 pr-6">
            <h3 className="truncate text-sm font-black uppercase tracking-wide text-[#171717]">
              {kategori.name}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#737373]">
              {kategori.description ?? (
                <T>{"Jelajahi koleksi gear fotografi pilihan ZUGOCAM."}</T>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
        <span
          className={`rounded-none px-2.5 py-0.5 text-[11px] font-black uppercase ${
            aktif
              ? "bg-[#FFD400] text-[#171717]"
              : "bg-[#F4F5F7] text-[#171717]"
          }`}
        >
          {kategori.productsCount}
          <T>{" Produk"}</T>
        </span>

        <Link
          href={hrefKatalog}
          onClick={(event) => event.stopPropagation()}
          className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#525252] transition hover:text-[#171717] hover:underline"
        >
          <span>
            <T>{"Katalog"}</T>
          </span>
          <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}

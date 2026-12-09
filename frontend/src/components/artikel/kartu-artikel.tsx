"use client";
import { getIntlLocale } from "@/i18n/language.store";
import { useBahasa } from "@/i18n/language.store";

import { T } from "@/i18n/text";

import Image from "next/image";
import Link from "next/link";

import { ArrowRight, Calendar, ImageOff, User } from "lucide-react";

import type { ArtikelRingkas } from "@/features/artikel/artikel.types";

interface KartuArtikelProps {
  readonly artikel: ArtikelRingkas;
}

function formatTanggal(tanggal: string | null): string {
  if (!tanggal) {
    return "Artikel ZUGOCAM";
  }

  const nilaiTanggal = new Date(tanggal);
  if (Number.isNaN(nilaiTanggal.getTime())) {
    return "Artikel ZUGOCAM";
  }

  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(nilaiTanggal);
}

/**
 * Kartu ringkasan artikel bergaya editorial ZUGOCAM.
 */
export function KartuArtikel({ artikel }: KartuArtikelProps) {
  useBahasa();

  return (
    <Link
      href={`/artikel/${encodeURIComponent(artikel.slug)}`}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs transition-all hover:border-[#FFD400] hover:shadow-md"
    >
      <div>
        <div className="relative h-44 overflow-hidden bg-[#171717]">
          {artikel.coverImageUrl ? (
            <Image
              src={artikel.coverImageUrl}
              alt={artikel.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              unoptimized
              className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-600">
              <ImageOff className="size-9" />
            </div>
          )}

          {artikel.category && (
            <span className="absolute left-3 top-3 rounded-lg bg-[#FFD400] px-2.5 py-1 text-[10px] font-black uppercase text-[#171717]">
              {artikel.category}
            </span>
          )}
        </div>

        <div className="space-y-2 p-5">
          <div className="flex items-center gap-3 text-[10px] font-semibold text-gray-400">
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3" />
              {formatTanggal(artikel.publishedAt)}
            </span>
          </div>

          <h2 className="line-clamp-2 text-sm font-black leading-snug text-[#171717] transition-colors group-hover:text-[#C99700]">
            {artikel.title}
          </h2>

          <p className="line-clamp-3 text-xs leading-relaxed text-gray-500">
            <T>
              {artikel.excerpt ||
                "Baca selengkapnya untuk mengetahui informasi lebih lanjut."}
            </T>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 px-5 pb-4 pt-2 text-xs">
        <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
          <User className="size-3.5 text-gray-400" />
          {artikel.author?.name ?? <T>{"Tim Editorial ZUGOCAM"}</T>}
        </span>

        <span className="inline-flex items-center gap-1 font-extrabold text-[#C99700]">
          <span>
            <T>{"Baca"}</T>
          </span>
          <ArrowRight className="size-3.5" />
        </span>
      </div>
    </Link>
  );
}

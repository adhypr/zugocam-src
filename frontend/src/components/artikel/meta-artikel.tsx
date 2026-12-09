"use client";
import { getIntlLocale } from "@/i18n/language.store";
import { useBahasa } from "@/i18n/language.store";

import { T } from "@/i18n/text";

import { useEffect } from "react";

import { CalendarDays, Clock3, UserRound } from "lucide-react";

import type { ArtikelRingkas } from "@/features/artikel/artikel.types";

// Properti metadata artikel.
interface MetaArtikelProps {
  readonly artikel: ArtikelRingkas & {
    readonly content?: string;
  };
}

// Memformat tanggal publikasi.
function formatTanggal(tanggal: string | null): string {
  if (!tanggal) {
    return "Belum tersedia";
  }

  const nilaiTanggal = new Date(tanggal);

  if (Number.isNaN(nilaiTanggal.getTime())) {
    return "Tanggal tidak tersedia";
  }

  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(nilaiTanggal);
}

// Memperkirakan waktu baca artikel.
function hitungWaktuBaca(konten: string): number {
  const jumlahKata = konten.trim().split(/\s+/).filter(Boolean).length;

  return Math.max(1, Math.ceil(jumlahKata / 200));
}

// Menampilkan metadata dan informasi SEO artikel.
export function MetaArtikel({ artikel }: MetaArtikelProps) {
  useBahasa();

  const judulMeta = artikel.metaTitle?.trim() || artikel.title;

  const deskripsiMeta =
    artikel.metaDescription?.trim() ||
    artikel.excerpt ||
    "Baca artikel terbaru dari Zugocam.";

  const waktuBaca = hitungWaktuBaca(artikel.content ?? artikel.excerpt ?? "");

  // Memperbarui judul dan deskripsi halaman secara dinamis.
  useEffect(() => {
    document.title = `${judulMeta} | ZUGOCAM`;

    let metaDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );

    if (!metaDescription) {
      metaDescription = document.createElement("meta");

      metaDescription.name = "description";

      document.head.appendChild(metaDescription);
    }

    metaDescription.content = deskripsiMeta;
  }, [judulMeta, deskripsiMeta]);

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-neutral-500">
      {artikel.category && (
        <span className="rounded-full bg-yellow-100 px-3 py-1.5 font-bold text-yellow-800">
          {artikel.category}
        </span>
      )}

      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="size-3.5" />
        {formatTanggal(artikel.publishedAt)}
      </span>

      {artikel.author && (
        <span className="inline-flex items-center gap-1.5">
          <UserRound className="size-3.5" />
          {artikel.author.name}
        </span>
      )}

      {artikel.content && (
        <span className="inline-flex items-center gap-1.5">
          <Clock3 className="size-3.5" />
          {waktuBaca}
          <T>{" menit baca"}</T>
        </span>
      )}
    </div>
  );
}

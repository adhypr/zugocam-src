"use client";
import { T } from "@/i18n/text";

import type { ArtikelDetail } from "@/features/artikel/artikel.types";

// Properti konten artikel.
interface KontenArtikelProps {
  readonly artikel: ArtikelDetail;
}

// Menampilkan konten artikel sebagai teks yang aman.
// Konten tidak dieksekusi sebagai HTML mentah.
export function KontenArtikel({ artikel }: KontenArtikelProps) {
  const paragraf = artikel.content
    .trim()
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <article className="prose prose-neutral max-w-none">
      <div className="space-y-6 text-sm leading-8 text-neutral-700 sm:text-base sm:leading-9">
        {paragraf.map((teks, index) => (
          <p
            key={`${index}-${teks.slice(0, 24)}`}
            className="whitespace-pre-wrap wrap-break-word"
          >
            <T>{teks}</T>
          </p>
        ))}
      </div>
    </article>
  );
}

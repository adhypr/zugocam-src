"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

interface GaleriProdukProps {
  readonly name: string;
  readonly imageUrl: string | null;
  readonly gallery: string[];
  readonly badgeLabel?: string;
}

export function GaleriProduk({
  name,
  imageUrl,
  gallery,
  badgeLabel = "ZUGOCAM",
}: GaleriProdukProps) {
  const { t } = useBahasa();

  const gambar = Array.from(
    new Set(
      [imageUrl, ...gallery].filter((item): item is string => Boolean(item)),
    ),
  );
  const [indeksAktif, setIndeksAktif] = useState(0);
  const [lightboxTerbuka, setLightboxTerbuka] = useState(false);

  const indeksValid =
    gambar.length > 0 ? Math.min(indeksAktif, gambar.length - 1) : 0;
  const gambarUtama = gambar[indeksValid] ?? null;

  function keSebelumnya() {
    if (gambar.length <= 1) return;
    setIndeksAktif((prev) => (prev - 1 + gambar.length) % gambar.length);
  }

  function keBerikutnya() {
    if (gambar.length <= 1) return;
    setIndeksAktif((prev) => (prev + 1) % gambar.length);
  }

  return (
    <div className="space-y-3">
      {/* Frame gambar utama */}
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-none border border-[#E5E7EB] bg-white p-6">
        {gambarUtama ? (
          <img
            src={gambarUtama}
            alt={name}
            className="h-full w-full object-contain transition duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-[#9CA3AF]">
            <Camera className="size-14 stroke-[1.5]" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              <T>{"Gambar produk belum tersedia"}</T>
            </span>
          </div>
        )}

        <span className="absolute left-3.5 top-3.5 rounded-none bg-[#FFD400] px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#171717]">
          {badgeLabel}
        </span>

        {gambarUtama && (
          <button
            type="button"
            onClick={() => setLightboxTerbuka(true)}
            aria-label={t("Perbesar gambar produk")}
            className="absolute bottom-3.5 right-3.5 flex size-9 items-center justify-center rounded-none border border-[#D4D4D4] bg-white text-[#171717] transition hover:border-[#171717] hover:bg-[#F9FAFB]"
          >
            <Maximize2 className="size-4" />
          </button>
        )}
      </div>

      {/* Strip thumbnail dengan panah kiri/kanan */}
      {gambar.length > 0 && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={keSebelumnya}
            disabled={gambar.length <= 1}
            aria-label={t("Gambar sebelumnya")}
            className="flex h-16 w-7 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="scrollbar-hidden flex min-w-0 flex-1 gap-2 overflow-x-auto">
            {gambar.map((item, index) => (
              <button
                key={`${item}-${index}`}
                type="button"
                onClick={() => setIndeksAktif(index)}
                aria-label={t(`Lihat gambar ${index + 1}`)}
                className={`relative size-16 shrink-0 overflow-hidden rounded-none border-2 bg-white p-1 transition ${
                  indeksValid === index
                    ? "border-[#FFD400]"
                    : "border-[#E5E7EB] hover:border-[#A3A3A3]"
                }`}
              >
                <img
                  src={item}
                  alt={`${name} ${index + 1}`}
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={keBerikutnya}
            disabled={gambar.length <= 1}
            aria-label={t("Gambar berikutnya")}
            className="flex h-16 w-7 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      {/* Lightbox fullscreen */}
      {lightboxTerbuka && gambarUtama && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxTerbuka(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl rounded-none border border-[#E5E7EB] bg-white p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxTerbuka(false)}
              aria-label={t("Tutup tampilan penuh")}
              className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#171717] hover:bg-[#F4F5F7]"
            >
              <X className="size-4" />
            </button>
            <img
              src={gambarUtama}
              alt={name}
              className="max-h-[78vh] w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

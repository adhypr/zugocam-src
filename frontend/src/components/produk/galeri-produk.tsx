"use client";

import { useState } from "react";
import Image from "next/image";

import { Camera } from "lucide-react";

interface GaleriProdukProps {
  readonly nama: string;
  readonly imageUrl: string | null;
  readonly gallery: readonly string[] | null;
}

export function GaleriProduk({
  nama,
  imageUrl,
  gallery,
}: GaleriProdukProps) {
  const gambar = Array.from(
    new Set([
      ...(imageUrl ? [imageUrl] : []),
      ...(gallery ?? []),
    ]),
  );

  const [gambarAktif, setGambarAktif] = useState(0);

  const gambarTerpilih = gambar[gambarAktif];

  return (
    <div className="space-y-4">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-[#E5E7EB] bg-[#F4F5F7]">
        {gambarTerpilih ? (
          <Image
            src={gambarTerpilih}
            alt={`${nama} gambar ${gambarAktif + 1}`}
            fill
            priority
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain p-6"
          />
        ) : (
          <div className="text-center">
            <Camera
              size={100}
              strokeWidth={1}
              className="mx-auto text-[#C6CAD2]"
            />

            <p className="mt-4 text-sm text-[#858B96]">
              Gambar produk belum tersedia
            </p>
          </div>
        )}

        <span className="absolute left-5 top-5 rounded-full bg-[#FFD400] px-4 py-2 text-xs font-black text-[#171717]">
          ZUGOCAM
        </span>
      </div>

      {gambar.length > 1 && (
        <div className="scrollbar-hidden flex gap-3 overflow-x-auto">
          {gambar.map((item, index) => (
            <button
              key={`${item}-${index}`}
              type="button"
              onClick={() => setGambarAktif(index)}
              aria-label={`Pilih gambar ${index + 1}`}
              aria-pressed={gambarAktif === index}
              className={`relative size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-[#F4F5F7] ${
                gambarAktif === index
                  ? "border-[#FFD400]"
                  : "border-[#E5E7EB]"
              }`}
            >
              <Image
                src={item}
                alt={`${nama} thumbnail ${index + 1}`}
                fill
                unoptimized
                sizes="80px"
                className="object-contain p-1"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

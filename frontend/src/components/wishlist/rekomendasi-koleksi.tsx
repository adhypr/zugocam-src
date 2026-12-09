"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Camera, ChevronLeft, ChevronRight } from "lucide-react";

import { useDaftarProduk } from "@/features/produk/produk.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

interface RekomendasiKoleksiProps {
  readonly wishlistIds: string[];
}

export function RekomendasiKoleksi({ wishlistIds }: RekomendasiKoleksiProps) {
  const { t } = useBahasa();

  const { data, isLoading } = useDaftarProduk({
    limit: 12,
    page: 1,
    sort: "newest",
  });

  const [offset, setOffset] = useState(0);

  const semuaProduk = data?.data ?? [];
  const belumDiWishlist = semuaProduk.filter(
    (item) => !wishlistIds.includes(item.id),
  );
  const daftarSumber =
    belumDiWishlist.length >= 4 ? belumDiWishlist : semuaProduk;

  if (isLoading) {
    return (
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1.5 bg-[#FFD400]" />
            <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
              <T>{"Rekomendasi Untuk Koleksi Anda"}</T>
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-none border border-[#E5E7EB] bg-white"
            />
          ))}
        </div>
      </section>
    );
  }

  if (daftarSumber.length === 0) {
    return null;
  }

  const ukuranHalaman = 4;
  const maxOffset = Math.max(0, daftarSumber.length - ukuranHalaman);
  const offsetValid = Math.min(offset, maxOffset);
  const produkTampil = daftarSumber.slice(
    offsetValid,
    offsetValid + ukuranHalaman,
  );

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            <T>{"Rekomendasi Untuk Koleksi Anda"}</T>
          </h2>
        </div>

        <Link
          href="/produk"
          className="text-xs font-bold text-[#171717] transition hover:underline"
        >
          <T>{"Lihat Semua Rekomendasi →"}</T>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOffset((prev) => Math.max(0, prev - 1))}
          disabled={offsetValid === 0}
          aria-label={t("Rekomendasi sebelumnya")}
          className="flex h-20 w-7 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>

        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {produkTampil.map((item) => (
            <Link
              key={item.id}
              href={`/produk/${encodeURIComponent(item.slug)}`}
              className="group flex items-center gap-3 rounded-none border border-[#171717] bg-white p-2.5 shadow-[3px_3px_0px_0px_#171717] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFFDF2] hover:shadow-[5px_5px_0px_0px_#171717]"
            >
              <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden bg-[#F9FAFB] p-1">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="64px"
                    unoptimized
                    className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <Camera size={24} className="text-[#C6CAD2]" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="line-clamp-2 text-xs font-bold leading-snug text-[#171717] group-hover:underline">
                  {item.name}
                </p>
                <p className="text-xs font-black text-[#171717]">
                  {formatRupiah(item.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOffset((prev) => Math.min(maxOffset, prev + 1))}
          disabled={offsetValid >= maxOffset}
          aria-label={t("Rekomendasi berikutnya")}
          className="flex h-20 w-7 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </section>
  );
}

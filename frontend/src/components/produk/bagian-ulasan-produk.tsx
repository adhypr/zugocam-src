"use client";
import { getIntlLocale } from "@/i18n/language.store";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

import type {
  RingkasanUlasanProduk,
  UlasanPublik,
} from "@/features/ulasan/ulasan.types";

interface BagianUlasanProdukProps {
  readonly reviews: UlasanPublik[];
  readonly summary: RingkasanUlasanProduk | undefined;
  readonly sedangMemuat?: boolean;
}

function formatTanggalUlasan(iso: string): string {
  try {
    return new Intl.DateTimeFormat(getIntlLocale(), {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function BagianUlasanProduk({
  reviews,
  summary,
  sedangMemuat = false,
}: BagianUlasanProdukProps) {
  const { t } = useBahasa();

  const [indeksUlasan, setIndeksUlasan] = useState(0);
  const [tampilkanSemua, setTampilkanSemua] = useState(false);

  const totalReviews = summary?.totalReviews ?? 0;
  const averageRating = summary?.averageRating ?? 0;
  const distribusi = summary?.ratingDistribution ?? {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  const indeksValid =
    reviews.length > 0 ? Math.min(indeksUlasan, reviews.length - 1) : 0;
  const ulasanAktif = reviews[indeksValid] ?? null;

  return (
    <section id="ulasan-produk" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="h-5 w-1.5 bg-[#FFD400]" />
          <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
            <T>{"Review & Penilaian"}</T>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/akun/review-saya"
            className="inline-flex items-center gap-1 border border-[#171717] bg-[#FFD400] px-2.5 py-1 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#E5BE00]"
          >
            <Star className="size-3 fill-[#171717]" />
            <span>
              <T>{"Tulis Ulasan"}</T>
            </span>
          </Link>

          {reviews.length > 1 && (
            <button
              type="button"
              onClick={() => setTampilkanSemua((prev) => !prev)}
              className="text-xs font-bold text-[#171717] transition hover:underline"
            >
              <T>
                {tampilkanSemua ? "Tampilan Ringkas →" : "Lihat Semua Review →"}
              </T>
            </button>
          )}
        </div>
      </div>

      <div className="rounded-none border border-[#E5E7EB] bg-white p-5">
        {sedangMemuat ? (
          <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
            <div className="h-28 animate-pulse bg-[#F4F5F7]" />
            <div className="h-28 animate-pulse bg-[#F4F5F7]" />
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr] md:items-center">
            {/* Skor rata-rata + Bar Distribusi */}
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="shrink-0 text-center sm:min-w-[110px]">
                <div className="text-3xl font-black text-[#171717]">
                  {totalReviews > 0 ? averageRating.toFixed(1) : "0.0"}
                  <span className="text-base font-bold text-[#737373]">
                    <T> </T>/ 5
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((bintang) => (
                    <Star
                      key={bintang}
                      className={`size-4 ${
                        bintang <= Math.round(averageRating)
                          ? "fill-[#FFD400] text-[#FFD400]"
                          : "fill-[#E5E7EB] text-[#E5E7EB]"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-xs font-medium text-[#737373]">
                  ({totalReviews}
                  <T>{" Review)"}</T>
                </p>
              </div>

              <div className="flex-1 space-y-1.5">
                {([5, 4, 3, 2, 1] as const).map((bintang) => {
                  const jumlah = distribusi[bintang] ?? 0;
                  const persen =
                    totalReviews > 0
                      ? Math.round((jumlah / totalReviews) * 100)
                      : 0;
                  return (
                    <div
                      key={bintang}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span className="flex w-7 shrink-0 items-center gap-0.5 font-semibold text-[#525252]">
                        <T>{bintang}</T>
                        <Star className="size-3 fill-[#FFD400] text-[#FFD400]" />
                      </span>
                      <div className="h-2 flex-1 overflow-hidden bg-[#F4F5F7]">
                        <div
                          className="h-full bg-[#FFD400]"
                          style={{ width: `${persen}%` }}
                        />
                      </div>
                      <span className="w-6 text-right text-[11px] font-semibold text-[#525252]">
                        {jumlah}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daftar atau Carousel Review */}
            {ulasanAktif ? (
              tampilkanSemua ? (
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {reviews.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#171717]">
                            {item.user.name}
                          </span>
                          <span className="bg-[#FFD400] px-1.5 py-0.5 text-[10px] font-bold text-[#171717]">
                            <T>{"Pembeli Terverifikasi"}</T>
                          </span>
                        </div>
                        <span className="text-[11px] text-[#737373]">
                          {formatTanggalUlasan(item.createdAt)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((bintang) => (
                          <Star
                            key={bintang}
                            className={`size-3 ${
                              bintang <= item.rating
                                ? "fill-[#FFD400] text-[#FFD400]"
                                : "fill-[#E5E7EB] text-[#E5E7EB]"
                            }`}
                          />
                        ))}
                      </div>
                      {item.title && (
                        <p className="mt-1.5 text-xs font-bold text-[#171717]">
                          {item.title}
                        </p>
                      )}
                      {item.comment && (
                        <p className="mt-1 text-xs leading-relaxed text-[#404040]">
                          {item.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setIndeksUlasan(
                        (prev) => (prev - 1 + reviews.length) % reviews.length,
                      )
                    }
                    disabled={reviews.length <= 1}
                    aria-label={t("Ulasan sebelumnya")}
                    className="flex size-8 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="size-4" />
                  </button>

                  <div className="flex-1 rounded-none border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#171717]">
                          {ulasanAktif.user.name}
                        </span>
                        <span className="bg-[#FFD400] px-1.5 py-0.5 text-[10px] font-bold text-[#171717]">
                          <T>{"Pembeli Terverifikasi"}</T>
                        </span>
                      </div>
                      <span className="text-[11px] text-[#737373]">
                        {formatTanggalUlasan(ulasanAktif.createdAt)}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((bintang) => (
                        <Star
                          key={bintang}
                          className={`size-3.5 ${
                            bintang <= ulasanAktif.rating
                              ? "fill-[#FFD400] text-[#FFD400]"
                              : "fill-[#E5E7EB] text-[#E5E7EB]"
                          }`}
                        />
                      ))}
                    </div>

                    {ulasanAktif.title && (
                      <p className="mt-2 text-xs font-bold text-[#171717]">
                        {ulasanAktif.title}
                      </p>
                    )}
                    <p className="mt-1 text-xs leading-relaxed text-[#404040]">
                      <T>
                        {ulasanAktif.comment?.trim() ||
                          "Memberikan penilaian bintang untuk produk ini."}
                      </T>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setIndeksUlasan((prev) => (prev + 1) % reviews.length)
                    }
                    disabled={reviews.length <= 1}
                    aria-label={t("Ulasan berikutnya")}
                    className="flex size-8 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              )
            ) : (
              <div className="rounded-none border border-dashed border-[#D4D4D4] bg-[#F9FAFB] p-5 text-center">
                <p className="text-xs font-bold text-[#171717]">
                  <T>{"Belum ada ulasan untuk produk ini"}</T>
                </p>
                <p className="mt-1 text-xs text-[#737373]">
                  <T>
                    {
                      "Ulasan terverifikasi akan tampil di sini setelah pelanggan menyelesaikan pembelian."
                    }
                  </T>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

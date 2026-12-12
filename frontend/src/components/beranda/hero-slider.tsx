"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";
import { usePanelPencarianEza } from "@/features/ai-chat/panel-pencarian.store";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  DEFAULT_HERO_SLIDES,
  type SlideHero,
} from "@/features/pengaturan/banner-beranda";
import { usePengaturanPublik } from "@/features/pengaturan/pengaturan.hooks";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

function SlideIcon({ type }: { readonly type: SlideHero["icon"] }) {
  if (type === "lens") {
    return <IkonZugocam nama="lensa" ukuran={144} />;
  }
  if (type === "drone") {
    return <IkonZugocam nama="drone" ukuran={144} />;
  }
  return <IkonZugocam nama="kamera" ukuran={144} />;
}

export function HeroSlider({
  slides: previewSlides,
}: { readonly slides?: readonly SlideHero[] } = {}) {
  const settings = usePengaturanPublik(previewSlides === undefined);
  const daftarSlide = (
    previewSlides ??
    settings.data?.heroSlides ??
    DEFAULT_HERO_SLIDES
  ).filter((slide) => slide.isActive);
  const { t } = useBahasa();
  const bukaEza = usePanelPencarianEza((state) => state.buka);

  const [indeksAktif, setIndeksAktif] = useState(0);
  const indeksTampil = daftarSlide.length
    ? indeksAktif % daftarSlide.length
    : 0;
  const slide = daftarSlide[indeksTampil];

  if (!slide) return null;

  function slideSebelumnya() {
    setIndeksAktif(
      (prev) => (prev - 1 + daftarSlide.length) % daftarSlide.length,
    );
  }

  function slideBerikutnya() {
    setIndeksAktif((prev) => (prev + 1) % daftarSlide.length);
  }

  return (
    <section className="container-zugocam pt-4">
      <div className="relative overflow-hidden rounded-none border border-[#171717] bg-linear-to-r from-[#111111] via-[#171717] to-[#1F1F1F] px-4 pb-14 pt-6 text-white shadow-[5px_5px_0px_0px_#171717] sm:px-12 sm:py-10">
        {slide.backgroundImageUrl && (
          <>
            <Image
              src={slide.backgroundImageUrl}
              alt=""
              fill
              unoptimized
              sizes="100vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0 bg-black"
              style={{ opacity: slide.overlayOpacity }}
            />
          </>
        )}
        {/* Aksen Kuning Halus */}
        <div className="pointer-events-none absolute -right-12 -top-12 size-64 rounded-none bg-[#FFD400]/15 blur-2xl" />

        {/* Tombol Panah Kiri */}
        <button
          type="button"
          onClick={slideSebelumnya}
          aria-label={t("Slide sebelumnya")}
          className="absolute bottom-3 left-3 z-10 flex size-10 sm:bottom-auto sm:top-1/2 sm:size-9 sm:-translate-y-1/2 items-center justify-center rounded-none border border-white/20 bg-[#262626]/90 text-white shadow-sm transition-colors hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Tombol Panah Kanan */}
        <button
          type="button"
          onClick={slideBerikutnya}
          aria-label={t("Slide berikutnya")}
          className="absolute bottom-3 right-3 z-10 flex size-10 sm:bottom-auto sm:top-1/2 sm:size-9 sm:-translate-y-1/2 items-center justify-center rounded-none border border-white/20 bg-[#262626]/90 text-white shadow-sm transition-colors hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
        >
          <ChevronRight size={18} />
        </button>

        <div className="relative grid items-center gap-4 px-0 sm:gap-6 sm:px-4 md:grid-cols-[1.25fr_0.75fr] md:px-6">
          {/* Konten Kiri */}
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[#FFD400]">
              <T>{slide.eyebrow}</T>
            </p>

            <h1 className="mt-2 max-w-xl text-2xl font-black leading-[1.12] tracking-tight text-white sm:text-4xl">
              <T>{slide.judul}</T>
            </h1>

            <p className="mt-3 max-w-lg text-xs leading-relaxed text-neutral-300 sm:text-sm">
              <T>{slide.deskripsi}</T>
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href={slide.hrefCta}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase tracking-wider text-[#171717] shadow-2xs transition-colors hover:bg-[#E9BD00]"
              >
                <span>
                  <T>{slide.labelCta}</T>
                </span>
                <ArrowRight size={15} />
              </Link>

              {slide.labelEza && (
                <button
                  type="button"
                  onClick={bukaEza}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-none border border-white/30 bg-white/5 px-4 text-xs font-extrabold text-white transition-colors hover:border-[#FFD400] hover:text-[#FFD400]"
                >
                  <T>{slide.labelEza}</T>
                </button>
              )}
            </div>

            {/* Indikator Dots */}
            <div className="mt-4 flex items-center justify-center gap-1.5 sm:mt-6 sm:justify-start">
              {daftarSlide.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndeksAktif(idx)}
                  aria-label={t(`Pilih slide ${idx + 1}`)}
                  aria-pressed={idx === indeksTampil}
                  className="flex size-8 items-center justify-center"
                >
                  <span
                    className={`h-2 transition-all ${idx === indeksTampil ? "w-6 bg-[#FFD400]" : "w-2 bg-white/30"}`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Visual Showcase Kanan */}
          <div className="relative hidden min-h-[200px] flex-col sm:flex items-center justify-center rounded-none border border-[#FFD400]/40 bg-[#0D0D0D] p-6 text-white shadow-lg">
            {slide.labelBadge && (
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#171717]">
                <ShieldCheck size={12} />
                <T>{slide.labelBadge}</T>
              </span>
            )}

            {slide.imageUrl ? (
              <Image
                src={slide.imageUrl}
                alt={slide.judulShowcase || slide.judul}
                width={320}
                height={180}
                unoptimized
                className="h-36 w-full object-contain"
              />
            ) : (
              <SlideIcon type={slide.icon} />
            )}

            <div className="mt-4 w-full border-t border-white/15 pt-3 text-center">
              <p className="text-xs font-black tracking-wider text-[#FFD400]">
                <T>{slide.judulShowcase}</T>
              </p>
              <p className="mt-0.5 text-[11px] text-gray-300">
                <T>{slide.subShowcase}</T>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

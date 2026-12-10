"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";
import { usePanelPencarianEza } from "@/features/ai-chat/panel-pencarian.store";

import { useState } from "react";
import Link from "next/link";

import {
  Aperture,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Plane,
  ShieldCheck,
} from "lucide-react";

interface SlideHero {
  readonly eyebrow: string;
  readonly judul: string;
  readonly deskripsi: string;
  readonly labelCta: string;
  readonly hrefCta: string;
  readonly labelBadge: string;
  readonly judulShowcase: string;
  readonly subShowcase: string;
  readonly icon: "camera" | "lens" | "drone";
}

const daftarSlide: readonly SlideHero[] = [
  {
    eyebrow: "ZUGOCAM STORE",
    judul: "KOLEKSI KAMERA & PRO GEAR TERBAIK",
    deskripsi:
      "Temukan berbagai kamera mirrorless, DSLR, lensa prime, dan perlengkapan studio bergaransi resmi hanya di ZUGOCAM.",
    labelCta: "BELI SEKARANG",
    hrefCta: "/produk",
    labelBadge: "100% ORIGINAL",
    judulShowcase: "MIRRORLESS PRO SERIES",
    subShowcase: "Garansi Resmi Indonesia",
    icon: "camera",
  },
  {
    eyebrow: "OPTICAL PRECISION",
    judul: "LENSA PRIME & ZOOM PILIHAN",
    deskripsi:
      "Tajamkan setiap momen portrait, landscape, hingga sinematografi dengan lensa pilihan dari Sony, Canon, Fujifilm, dan Sigma.",
    labelCta: "JELAJAHI LENSA",
    hrefCta: "/produk?kategori=lensa",
    labelBadge: "BEST OPTICS",
    judulShowcase: "MASTER SERIES LENS",
    subShowcase: "F/1.4 · F/2.8 Ready Stock",
    icon: "lens",
  },
  {
    eyebrow: "AERIAL & CREATOR GEAR",
    judul: "DRONE & ACTION CAM TERBARU",
    deskripsi:
      "Abadikan sudut sinematik dari udara maupun petualangan ekstrem dengan pengiriman aman & berasuransi penuh.",
    labelCta: "LIHAT PROMO",
    hrefCta: "/promo",
    labelBadge: "OFFICIAL STORE",
    judulShowcase: "CREATOR KIT 4K",
    subShowcase: "Packing Aman & Cepat",
    icon: "drone",
  },
];

function SlideIcon({ type }: { readonly type: SlideHero["icon"] }) {
  if (type === "lens") {
    return <Aperture size={92} strokeWidth={1.3} className="text-[#FFD400]" />;
  }
  if (type === "drone") {
    return <Plane size={92} strokeWidth={1.3} className="text-[#FFD400]" />;
  }
  return <Camera size={92} strokeWidth={1.3} className="text-[#FFD400]" />;
}

export function HeroSlider() {
  const { t } = useBahasa();
  const bukaEza = usePanelPencarianEza((state) => state.buka);

  const [indeksAktif, setIndeksAktif] = useState(0);
  const slide = daftarSlide[indeksAktif] ?? daftarSlide[0];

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
      <div className="relative overflow-hidden rounded-none border border-[#171717] bg-linear-to-r from-[#111111] via-[#171717] to-[#1F1F1F] px-6 py-8 text-white shadow-[5px_5px_0px_0px_#171717] sm:px-12 sm:py-10">
        {/* Aksen Kuning Halus */}
        <div className="pointer-events-none absolute -right-12 -top-12 size-64 rounded-none bg-[#FFD400]/15 blur-2xl" />

        {/* Tombol Panah Kiri */}
        <button
          type="button"
          onClick={slideSebelumnya}
          aria-label={t("Slide sebelumnya")}
          className="absolute left-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-none border border-white/20 bg-[#262626]/90 text-white shadow-sm transition-colors hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Tombol Panah Kanan */}
        <button
          type="button"
          onClick={slideBerikutnya}
          aria-label={t("Slide berikutnya")}
          className="absolute right-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-none border border-white/20 bg-[#262626]/90 text-white shadow-sm transition-colors hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
        >
          <ChevronRight size={18} />
        </button>

        <div className="relative grid items-center gap-6 px-4 md:grid-cols-[1.25fr_0.75fr] md:px-6">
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

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={slide.hrefCta}
                className="inline-flex h-10 items-center gap-2 rounded-none bg-[#FFD400] px-5 text-xs font-black uppercase tracking-wider text-[#171717] shadow-2xs transition-colors hover:bg-[#E9BD00]"
              >
                <span>
                  <T>{slide.labelCta}</T>
                </span>
                <ArrowRight size={15} />
              </Link>

              <button
                type="button"
                onClick={bukaEza}
                className="inline-flex h-10 items-center gap-2 rounded-none border border-white/30 bg-white/5 px-4 text-xs font-extrabold text-white transition-colors hover:border-[#FFD400] hover:text-[#FFD400]"
              >
                <T>{"Tanya Asisten Eza"}</T>
              </button>
            </div>

            {/* Indikator Dots */}
            <div className="mt-6 flex items-center gap-1.5">
              {daftarSlide.map((item, idx) => (
                <button
                  key={item.eyebrow}
                  type="button"
                  onClick={() => setIndeksAktif(idx)}
                  aria-label={t(`Pilih slide ${idx + 1}`)}
                  className={`h-2 rounded-none transition-all ${
                    idx === indeksAktif
                      ? "w-6 bg-[#FFD400]"
                      : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Visual Showcase Kanan */}
          <div className="relative flex min-h-[200px] flex-col items-center justify-center rounded-none border border-[#FFD400]/40 bg-[#0D0D0D] p-6 text-white shadow-lg">
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-none bg-[#FFD400] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#171717]">
              <ShieldCheck size={12} />
              <T>{slide.labelBadge}</T>
            </span>

            <SlideIcon type={slide.icon} />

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

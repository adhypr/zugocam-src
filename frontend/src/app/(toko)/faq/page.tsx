import { T } from "@/i18n/text";

import Link from "next/link";
import type { Metadata } from "next";

import {
  ArrowLeft,
  ChevronRight,
  Headphones,
  Home,
  MessageCircle,
} from "lucide-react";

import { DaftarFaq } from "@/components/informasi/daftar-faq";
import { STORE_CONTACT } from "@/features/informasi/bantuan.data";

export const metadata: Metadata = {
  title: "Pertanyaan yang Sering Diajukan (FAQ) | ZUGOCAM",
  description:
    "Kumpulan pertanyaan yang paling sering ditanyakan seputar belanja kamera, metode pembayaran, pengiriman, pre-order, dan garansi resmi ZUGOCAM.",
};

/**
 * Halaman FAQ ZUGOCAM dengan hero banner, filter kategori & pencarian interaktif,
 * akordeon pertanyaan, serta sidebar tautan ke Pusat Bantuan dan Kontak.
 */
export default function HalamanFaq() {
  return (
    <div className="w-full bg-[#F7F8FA]">
      <section className="border-b-4 border-[#FFD400] bg-[#171717] py-10 text-white md:py-14">
        <div className="container-zugocam max-w-6xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-gray-400"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#FFD400]"
            >
              <Home size={13} />
              <span>
                <T>{"Beranda"}</T>
              </span>
            </Link>
            <ChevronRight size={13} />
            <Link
              href="/pusat-bantuan"
              className="transition-colors hover:text-[#FFD400]"
            >
              <T>{"Pusat Bantuan"}</T>
            </Link>
            <ChevronRight size={13} />
            <span className="text-gray-200">FAQ</span>
          </nav>

          <p className="mb-2 text-[11px] font-black uppercase tracking-widest text-[#FFD400]">
            <T>{"PUSAT BANTUAN ZUGOCAM"}</T>
          </p>

          <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-[42px]">
            <T>{"Pertanyaan yang"}</T>
            <T> </T>
            <span className="text-[#FFD400]">
              <T>{"sering ditanyakan"}</T>
            </span>
          </h1>

          <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            <T>
              {
                "Semua yang perlu Anda tahu tentang belanja di ZUGOCAM — pemesanan, pembayaran, pengiriman, promo, dan klaim garansi resmi."
              }
            </T>
          </p>
        </div>
      </section>

      <section className="py-6 md:py-10">
        <div className="container-zugocam grid max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <DaftarFaq />
          </div>

          <aside className="border border-[#171717] bg-[#171717] p-5 text-white shadow-[4px_4px_0_#FFD400] sm:p-6 lg:sticky lg:top-28">
            <div className="mb-5 flex size-10 items-center justify-center bg-[#FFD400] text-[#171717]">
              <Headphones className="size-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-black uppercase tracking-wide text-white">
              <T>{"Masih ada pertanyaan?"}</T>
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-gray-300">
              <T>
                {
                  "Tim kami senang membantu konsultasi gear kamera maupun cek status pesanan Anda."
                }
              </T>
            </p>

            <div className="mt-5 space-y-2.5">
              {STORE_CONTACT.whatsappValid ? (
                <a
                  href={`https://wa.me/${STORE_CONTACT.whatsappRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
                >
                  <MessageCircle className="size-3.5" />
                  <span>
                    <T>{"Chat WhatsApp"}</T>
                  </span>
                </a>
              ) : (
                <Link
                  href="/kontak"
                  className="flex w-full items-center justify-center gap-2 rounded-none bg-[#FFD400] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-[#171717] transition-colors hover:bg-[#E9BD00]"
                >
                  <MessageCircle className="size-3.5" />
                  <span>
                    <T>{"Chat WhatsApp"}</T>
                  </span>
                </Link>
              )}

              <Link
                href="/kontak"
                className="flex w-full items-center justify-center rounded-none border border-white/20 bg-[#22242A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#2d3038]"
              >
                <T>{"Halaman Kontak"}</T>
              </Link>

              <Link
                href="/pusat-bantuan"
                className="flex w-full items-center justify-center gap-1.5 pt-2 text-xs font-bold text-[#FFD400] transition-colors hover:underline"
              >
                <ArrowLeft className="size-3.5" />
                <span>
                  <T>{"Kembali ke Pusat Bantuan"}</T>
                </span>
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

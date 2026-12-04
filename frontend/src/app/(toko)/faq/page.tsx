import Link from "next/link";

import { MessageCircle } from "lucide-react";

import { DaftarFaq } from "@/components/informasi/daftar-faq";

const WHATSAPP_RAW =
  process.env.NEXT_PUBLIC_STORE_WHATSAPP?.replace(/\D/g, "") ?? "";

/**
 * Halaman FAQ ZUGOCAM dengan hero banner gelap, filter kategori interaktif,
 * akordeon pertanyaan, dan sidebar bantuan cepat.
 */
export default function HalamanFaq() {
  const whatsappValid = /^[1-9]\d{7,14}$/.test(WHATSAPP_RAW);

  return (
    <div className="w-full bg-white">
      <section className="bg-[#171717] px-4 py-14 text-white md:py-16">
        <div className="mx-auto max-w-5xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-2 text-xs text-gray-400"
          >
            <Link href="/" className="transition-colors hover:text-[#FFD400]">
              Beranda
            </Link>
            <span>/</span>
            <span className="text-gray-200">FAQ</span>
          </nav>

          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FFD400]">
            PUSAT BANTUAN
          </p>

          <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl md:text-[42px]">
            Pertanyaan yang{" "}
            <span className="text-[#FFD400]">sering ditanyakan</span>
          </h1>

          <p className="mt-3.5 max-w-2xl text-xs leading-relaxed text-gray-300 sm:text-sm">
            Semua yang perlu Anda tahu tentang belanja di ZUGOCAM — pesanan,
            pembayaran, pengiriman, dan retur.
          </p>
        </div>
      </section>

      <section className="bg-white px-4 py-12 md:py-14">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            <DaftarFaq />
          </div>

          <aside className="rounded-2xl bg-[#171717] p-6 text-white shadow-md lg:sticky lg:top-24 lg:col-span-1">
            <h2 className="text-base font-extrabold text-white">
              Masih ada pertanyaan?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-gray-300">
              Tim kami senang membantu. Hubungi kami kapan saja.
            </p>

            <div className="mt-5 space-y-2.5">
              {whatsappValid ? (
                <a
                  href={`https://wa.me/${WHATSAPP_RAW}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD400] px-4 py-2.5 text-xs font-extrabold text-[#171717] shadow-xs transition-colors hover:bg-[#E9BD00]"
                >
                  <MessageCircle className="size-3.5" />
                  <span>Chat WhatsApp</span>
                </a>
              ) : (
                <Link
                  href="/kontak"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD400] px-4 py-2.5 text-xs font-extrabold text-[#171717] shadow-xs transition-colors hover:bg-[#E9BD00]"
                >
                  <MessageCircle className="size-3.5" />
                  <span>Chat WhatsApp</span>
                </Link>
              )}

              <Link
                href="/kontak"
                className="flex w-full items-center justify-center rounded-full border border-white/15 bg-[#22242A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#2d3038]"
              >
                Halaman Kontak
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

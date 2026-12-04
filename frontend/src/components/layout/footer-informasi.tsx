import Link from "next/link";

import {
  Camera,
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";

import { MetodePembayaran } from "./metode-pembayaran";

const tautanToko = [
  { label: "Semua Produk", href: "/produk" },
  { label: "Kategori", href: "/kategori" },
  { label: "Kamera", href: "/kategori?slug=kamera" },
  { label: "Lensa", href: "/kategori?slug=lensa" },
  { label: "Drone", href: "/kategori?slug=drone" },
  { label: "Flash Sale", href: "/flash-sale" },
];

const tautanInformasi = [
  { label: "Tentang ZUGOCAM", href: "/tentang-kami" },
  { label: "Artikel & Panduan", href: "/artikel" },
  { label: "Hubungi Kami", href: "/kontak" },
  { label: "FAQ", href: "/faq" },
  { label: "Lacak Pesanan", href: "/lacak-pesanan" },
];

export function FooterInformasi() {
  return (
    <footer className="bg-[#171717] text-white">
      <div className="container-zugocam grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1fr] lg:gap-10 lg:py-20">
        <div>
          <Link href="/" className="mb-6 flex w-fit items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#FFD400] text-[#171717]">
              <Camera size={26} strokeWidth={2.5} />
            </span>

            <span className="text-2xl font-black italic tracking-tight">
              ZUGO<span className="text-[#FFD400]">CAM</span>
            </span>
          </Link>

          <p className="max-w-sm text-sm leading-7 text-gray-400">
            ZUGOCAM hadir untuk membantu kamu menemukan kamera, lensa, drone,
            dan perlengkapan fotografi yang sesuai dengan kebutuhan kreatifmu.
          </p>

          <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-[#FFD400]">
            Capture your moments with ZUGOCAM.
          </p>
        </div>

        <div>
          <h3 className="mb-6 text-base font-bold">Toko</h3>

          <ul className="space-y-4">
            {tautanToko.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-gray-400 transition-colors hover:text-[#FFD400]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-6 text-base font-bold">Informasi</h3>

          <ul className="space-y-4">
            {tautanInformasi.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-[#FFD400]"
                >
                  {item.label}
                  <ArrowUpRight size={13} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-6 text-base font-bold">Hubungi Kami</h3>

          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <MapPin size={19} className="mt-0.5 shrink-0 text-[#FFD400]" />

              <p className="text-sm leading-6 text-gray-400">
                Informasi lokasi toko akan ditampilkan di halaman lokasi
                ZUGOCAM.
              </p>
            </div>

            <Link
              href="/kontak"
              className="flex items-center gap-3 text-sm text-gray-400 transition-colors hover:text-[#FFD400]"
            >
              <Mail size={19} className="shrink-0 text-[#FFD400]" />
              Hubungi melalui halaman kontak
            </Link>

            <Link
              href="/kontak"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FFD400] px-5 text-sm font-bold text-[#171717] transition-all hover:bg-[#E9BD00]"
            >
              <MessageCircle size={19} />
              Hubungi ZUGOCAM
            </Link>
          </div>
        </div>
      </div>

      <MetodePembayaran />

      <div className="border-t border-white/10">
        <div className="container-zugocam flex flex-col gap-3 py-6 text-xs text-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ZUGOCAM. All rights reserved.</p>

          <p>Built for photography enthusiasts.</p>
        </div>
      </div>
    </footer>
  );
}

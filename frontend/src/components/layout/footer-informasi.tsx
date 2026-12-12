"use client";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";

import {
  Camera,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Video,
} from "lucide-react";

const navigasiTautan = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/produk" },
  { label: "Kategori", href: "/kategori" },
  { label: "Promo", href: "/promo" },
  { label: "Artikel", href: "/artikel" },
] as const;

const kategoriTautan = [
  { label: "Kamera Mirrorless", slug: "kamera-mirrorless" },
  { label: "Kamera DSLR", slug: "kamera-dslr" },
  { label: "Lensa Kamera", slug: "lensa" },
  { label: "Drone & Aerial", slug: "drone" },
  { label: "Action Camera", slug: "action-camera" },
  { label: "Aksesori Studio", slug: "aksesori" },
] as const;

const bantuanTautan = [
  { label: "Pusat Bantuan", href: "/pusat-bantuan" },
  { label: "FAQ", href: "/faq" },
  { label: "Tentang ZUGOCAM", href: "/tentang-kami" },
  { label: "Lacak Pesanan", href: "/lacak-pesanan" },
  { label: "Wishlist & Keranjang", href: "/wishlist" },
] as const;

const kebijakanTautan = [
  { label: "Syarat & Ketentuan", href: "/kebijakan?tab=syarat-ketentuan" },
  { label: "Kebijakan Privasi", href: "/kebijakan?tab=privasi" },
  { label: "Info Pengiriman", href: "/kebijakan?tab=pengiriman" },
  { label: "Garansi & Retur", href: "/kebijakan?tab=garansi-retur" },
] as const;

const metodePembayaranBadges = [
  "BCA",
  "Mandiri",
  "BNI",
  "BRI",
  "QRIS",
  "Midtrans",
] as const;

const jasaPengirimanBadges = ["JNE", "J&T", "SiCepat", "GoSend"] as const;

export function FooterInformasi() {
  const { t } = useBahasa();

  return (
    <footer className="border-t border-[#E5E7EB] bg-[#F7F8FA] text-[#171717]">
      <div className="container-zugocam grid grid-cols-2 gap-x-4 gap-y-8 py-8 sm:gap-8 sm:py-12 lg:grid-cols-[1.4fr_0.8fr_0.95fr_0.95fr_0.95fr_1.15fr_1.1fr]">
        {/* Brand */}
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-none bg-[#171717] text-[#FFD400]">
              <Camera size={20} strokeWidth={2.3} />
            </span>

            <span className="text-lg font-black italic tracking-tight text-[#171717]">
              ZUGO<span className="text-[#D6AC00]">CAM</span>
              <sup className="ml-0.5 text-[9px] font-bold not-italic">®</sup>
            </span>
          </Link>

          <p className="mt-3 max-w-xs text-xs leading-relaxed text-[#525866]">
            <T>
              {
                "Toko kamera dan perlengkapan fotografi terpercaya. Menyediakan mirrorless, DSLR, lensa, drone, dan aksesori studio bergaransi resmi."
              }
            </T>
          </p>

          <div className="mt-4 flex items-center gap-2">
            {[Camera, Video, Globe, MessageCircle, Share2].map(
              (Icon, index) => (
                <Link
                  key={index}
                  href="/kontak"
                  aria-label={t("Media sosial ZUGOCAM")}
                  className="flex size-8 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525866] transition-colors hover:border-[#FFD400] hover:bg-[#FFD400] hover:text-[#171717]"
                >
                  <Icon size={14} />
                </Link>
              ),
            )}
          </div>
        </div>

        {/* Navigasi */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#171717]">
            <T>{"Navigasi"}</T>
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#525866]">
            {navigasiTautan.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-[#171717]"
                >
                  <T>{item.label}</T>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Kategori Produk */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#171717]">
            <T>{"Kategori Produk"}</T>
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#525866]">
            {kategoriTautan.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/produk?kategori=${encodeURIComponent(item.slug)}`}
                  className="transition-colors hover:text-[#171717]"
                >
                  <T>{item.label}</T>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Bantuan & Informasi */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#171717]">
            <T>{"Bantuan & Informasi"}</T>
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#525866]">
            {bantuanTautan.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-[#171717]"
                >
                  <T>{item.label}</T>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Kebijakan */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#171717]">
            <T>{"Kebijakan"}</T>
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-[#525866]">
            {kebijakanTautan.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-[#171717]"
                >
                  <T>{item.label}</T>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Kontak Kami */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#171717]">
            <T>{"Kontak Kami"}</T>
          </h3>
          <ul className="mt-3 space-y-2.5 text-xs text-[#525866]">
            <li className="flex items-center gap-2">
              <Mail size={14} className="shrink-0 text-[#9A7D00]" />
              <Link
                href="/kontak"
                className="truncate transition-colors hover:text-[#171717]"
              >
                halo@zugocam.id
              </Link>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={14} className="shrink-0 text-[#9A7D00]" />
              <span>+62 812-3456-7890</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={14} className="shrink-0 text-[#9A7D00]" />
              <span>Indonesia</span>
            </li>
          </ul>
        </div>

        {/* Metode Pembayaran & Pengiriman */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#171717]">
              <T>{"Metode Pembayaran"}</T>
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {metodePembayaranBadges.map((item) => (
                <span
                  key={item}
                  className="rounded-none border border-[#E5E7EB] bg-white px-2 py-1 text-[10px] font-extrabold text-[#171717]"
                >
                  <T>{item}</T>
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#171717]">
              <T>{"Jasa Pengiriman"}</T>
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {jasaPengirimanBadges.map((item) => (
                <span
                  key={item}
                  className="rounded-none border border-[#E5E7EB] bg-white px-2 py-1 text-[10px] font-extrabold text-[#171717]"
                >
                  <T>{item}</T>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-[#E5E7EB] bg-white">
        <div className="container-zugocam flex flex-col gap-2 py-4 text-[11px] text-[#737987] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} ZUGOCAM Store. All Rights Reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/kebijakan?tab=syarat-ketentuan"
              className="hover:text-[#171717]"
            >
              <T>{"Syarat & Ketentuan"}</T>
            </Link>
            <span>|</span>
            <Link
              href="/kebijakan?tab=privasi"
              className="hover:text-[#171717]"
            >
              <T>{"Kebijakan Privasi"}</T>
            </Link>
            <span>|</span>
            <Link href="/pusat-bantuan" className="hover:text-[#171717]">
              <T>{"Pusat Bantuan"}</T>
            </Link>
            <span>|</span>
            <Link href="/kontak" className="hover:text-[#171717]">
              <T>{"Hubungi Kami"}</T>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

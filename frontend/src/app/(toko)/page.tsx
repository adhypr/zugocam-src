import type { Metadata } from "next";

import { BannerPromoTiga } from "@/components/beranda/banner-promo-tiga";
import { EtalaseKoleksi } from "@/components/beranda/etalase-koleksi";
import { HeroSlider } from "@/components/beranda/hero-slider";
import { HighlightLayanan } from "@/components/beranda/highlight-layanan";
import { JelajahiKategori } from "@/components/beranda/jelajahi-kategori";
import { KoleksiBrand } from "@/components/beranda/koleksi-brand";
import { PopupBannerPromo } from "@/components/beranda/popup-banner-promo";
import { TerakhirDilihat } from "@/components/beranda/terakhir-dilihat";

export const metadata: Metadata = {
  title: {
    absolute: "ZUGOCAM — Toko Kamera, Lensa & Perlengkapan Fotografi Resmi",
  },
  description:
    "Belanja kamera mirrorless, DSLR, lensa pro, drone, lighting, dan aksesori fotografi bergaransi resmi dengan pengiriman aman di ZUGOCAM.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="bg-[#F7F8FA] pb-4">
      <HeroSlider />

      <HighlightLayanan />

      <JelajahiKategori />

      <BannerPromoTiga />

      <EtalaseKoleksi />

      <KoleksiBrand />

      <TerakhirDilihat />

      <PopupBannerPromo />
    </div>
  );
}

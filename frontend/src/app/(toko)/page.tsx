import { BannerPromoTiga } from "@/components/beranda/banner-promo-tiga";
import { EtalaseKoleksi } from "@/components/beranda/etalase-koleksi";
import { HeroSlider } from "@/components/beranda/hero-slider";
import { HighlightLayanan } from "@/components/beranda/highlight-layanan";
import { JelajahiKategori } from "@/components/beranda/jelajahi-kategori";
import { KoleksiBrand } from "@/components/beranda/koleksi-brand";
import { TerakhirDilihat } from "@/components/beranda/terakhir-dilihat";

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
    </div>
  );
}

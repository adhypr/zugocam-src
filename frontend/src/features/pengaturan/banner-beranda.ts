export interface SlideHero {
  readonly id: string;
  readonly isActive: boolean;
  readonly backgroundImageUrl: string | null;
  readonly imageUrl: string | null;
  readonly overlayOpacity: number;
  readonly labelEza: string;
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

export const DEFAULT_HERO_SLIDES: readonly SlideHero[] = [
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
    id: "hero-camera",
    isActive: true,
    backgroundImageUrl: null,
    imageUrl: null,
    overlayOpacity: 0.6,
    labelEza: "Tanya Asisten Eza",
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
    id: "hero-lens",
    isActive: true,
    backgroundImageUrl: null,
    imageUrl: null,
    overlayOpacity: 0.6,
    labelEza: "Tanya Asisten Eza",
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
    id: "hero-drone",
    isActive: true,
    backgroundImageUrl: null,
    imageUrl: null,
    overlayOpacity: 0.6,
    labelEza: "Tanya Asisten Eza",
  },
];

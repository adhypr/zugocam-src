import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Promo & Kode Voucher",
  description:
    "Cek promo aktif dan kode voucher diskon ZUGOCAM untuk kamera, lensa, dan perlengkapan fotografi bergaransi resmi.",
  path: "/promo",
});

export default function PromoLayout({ children }: { children: ReactNode }) {
  return children;
}

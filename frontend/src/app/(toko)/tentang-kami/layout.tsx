import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Tentang Kami",
  description:
    "Kenali ZUGOCAM — toko kamera, lensa, drone, dan gear fotografi terpercaya dengan jaminan produk original bergaransi resmi.",
  path: "/tentang-kami",
});

export default function TentangKamiLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

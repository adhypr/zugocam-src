import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Keranjang Belanja",
  description:
    "Kelola produk kamera dan perlengkapan fotografi di keranjang belanjamu sebelum checkout di ZUGOCAM.",
  path: "/keranjang",
  noIndex: true,
});

export default function KeranjangLayout({ children }: { children: ReactNode }) {
  return children;
}

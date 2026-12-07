import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Pencarian Produk",
  description:
    "Cari kamera mirrorless, DSLR, lensa, drone, dan perlengkapan fotografi sesuai kebutuhanmu di ZUGOCAM.",
  path: "/pencarian",
});

export default function PencarianLayout({ children }: { children: ReactNode }) {
  return children;
}

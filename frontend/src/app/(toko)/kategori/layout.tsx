import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Kategori Produk",
  description:
    "Telusuri seluruh kategori kamera mirrorless, DSLR, lensa, drone, lighting, dan aksesori fotografi di ZUGOCAM.",
  path: "/kategori",
});

export default function KategoriLayout({ children }: { children: ReactNode }) {
  return children;
}

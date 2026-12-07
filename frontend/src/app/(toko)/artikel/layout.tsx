import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Artikel & Panduan Fotografi",
  description:
    "Baca ulasan gear, tips pemotretan, dan panduan memilih kamera serta lensa dari tim ZUGOCAM.",
  path: "/artikel",
});

export default function ArtikelLayout({ children }: { children: ReactNode }) {
  return children;
}

import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Flash Sale & Penawaran Terbatas",
  description:
    "Dapatkan penawaran harga spesial dan flash sale kamera, lensa, serta aksesori fotografi resmi di ZUGOCAM.",
  path: "/flash-sale",
});

export default function FlashSaleLayout({ children }: { children: ReactNode }) {
  return children;
}

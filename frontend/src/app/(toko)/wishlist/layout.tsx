import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Wishlist Saya",
  description:
    "Daftar kamera, lensa, dan perlengkapan fotografi favorit yang kamu simpan di ZUGOCAM.",
  path: "/wishlist",
  noIndex: true,
});

export default function WishlistLayout({ children }: { children: ReactNode }) {
  return children;
}

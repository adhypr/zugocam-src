import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Lacak Pesanan",
  description:
    "Pantau status pengiriman dan riwayat resi pesanan kamera atau perlengkapan fotografi kamu di ZUGOCAM.",
  path: "/lacak-pesanan",
});

export default function LacakPesananLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

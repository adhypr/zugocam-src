import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Pesanan Saya",
  description:
    "Lihat daftar dan riwayat pesanan perlengkapan fotografi kamu di ZUGOCAM.",
  path: "/pesanan",
  noIndex: true,
});

export default function PesananLayout({ children }: { children: ReactNode }) {
  return children;
}

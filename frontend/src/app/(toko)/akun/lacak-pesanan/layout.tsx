import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Lacak Pesanan — Akun Saya",
  description:
    "Cek progres pengemasan hingga pengiriman paket pesanan akun ZUGOCAM kamu.",
  path: "/akun/lacak-pesanan",
  noIndex: true,
});

export default function AkunLacakPesananLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Alamat Saya — Akun Saya",
  description:
    "Kelola daftar alamat pengiriman utama dan cadangan untuk checkout ZUGOCAM.",
  path: "/akun/alamat-saya",
  noIndex: true,
});

export default function AlamatSayaLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

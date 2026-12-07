import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Pesanan Saya — Akun Saya",
  description: "Pantau daftar pesanan dan status transaksi akun ZUGOCAM kamu.",
  path: "/akun/pesanan-saya",
  noIndex: true,
});

export default function PesananSayaLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

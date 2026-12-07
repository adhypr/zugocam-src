import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Notifikasi — Akun Saya",
  description:
    "Pemberitahuan pembaruan status pesanan, promo, dan aktivitas akun ZUGOCAM.",
  path: "/akun/notifikasi",
  noIndex: true,
});

export default function NotifikasiLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Pengaturan — Akun Saya",
  description:
    "Kelola preferensi notifikasi dan pengaturan akun ZUGOCAM milikmu.",
  path: "/akun/pengaturan",
  noIndex: true,
});

export default function PengaturanAkunLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

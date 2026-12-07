import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Review Saya — Akun Saya",
  description:
    "Lihat dan kelola ulasan serta rating produk yang sudah kamu beli di ZUGOCAM.",
  path: "/akun/review-saya",
  noIndex: true,
});

export default function ReviewSayaLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

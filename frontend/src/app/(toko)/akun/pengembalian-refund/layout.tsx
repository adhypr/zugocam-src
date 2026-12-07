import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Pengembalian & Refund — Akun Saya",
  description:
    "Ajukan dan pantau status pengembalian produk atau pengembalian dana di ZUGOCAM.",
  path: "/akun/pengembalian-refund",
  noIndex: true,
});

export default function PengembalianRefundLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

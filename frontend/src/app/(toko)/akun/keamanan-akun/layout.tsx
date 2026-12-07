import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Keamanan Akun — Akun Saya",
  description:
    "Atur kata sandi dan keamanan akses akun pelanggan ZUGOCAM kamu.",
  path: "/akun/keamanan-akun",
  noIndex: true,
});

export default function KeamananAkunLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

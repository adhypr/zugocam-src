import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Profil Saya — Akun Saya",
  description: "Kelola informasi profil dan data pribadi akun ZUGOCAM.",
  path: "/akun/profil-saya",
  noIndex: true,
});

export default function ProfilSayaLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

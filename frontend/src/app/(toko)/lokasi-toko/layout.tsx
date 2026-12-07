import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Lokasi Toko & Cabang",
  description:
    "Temukan alamat showroom, jam operasional, dan layanan konsultasi kamera resmi ZUGOCAM.",
  path: "/lokasi-toko",
});

export default function LokasiTokoLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

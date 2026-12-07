import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ reference: string }>;
}): Promise<Metadata> {
  const { reference } = await params;
  const kode = decodeURIComponent(reference).trim() || reference;

  return buatMetadataHalaman({
    title: `Pembayaran ${kode}`,
    description: `Instruksi dan konfirmasi pembayaran untuk pesanan ${kode} di ZUGOCAM.`,
    path: `/pembayaran/${encodeURIComponent(kode)}`,
    noIndex: true,
  });
}

export default function PembayaranDetailLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

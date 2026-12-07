import type { Metadata } from "next";
import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const reference = decodeURIComponent(id).trim() || id;

  return buatMetadataHalaman({
    title: `Pesanan ${reference}`,
    description: `Detail transaksi, status pengiriman, dan invoice pesanan ${reference} di ZUGOCAM.`,
    path: `/pesanan/${encodeURIComponent(reference)}`,
    noIndex: true,
  });
}

export default function DetailPesananLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}

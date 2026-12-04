"use client";

import { TombolEza } from "./tombol-eza";

// Properti asisten spesifikasi produk.
interface AsistenSpesifikasiEzaProps {
  readonly productSlug: string;
  readonly productName: string;
}

// Asisten yang terikat pada satu produk.
export function AsistenSpesifikasiEza({
  productSlug,
  productName,
}: AsistenSpesifikasiEzaProps) {
  return (
    <TombolEza
      mode="spesifikasi"
      productSlug={productSlug}
      productName={productName}
    />
  );
}

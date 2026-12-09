import { T } from "@/i18n/text";

import { Suspense } from "react";
import type { Metadata } from "next";

import { KontenKebijakan } from "@/components/informasi/konten-kebijakan";

export const metadata: Metadata = {
  title: "Kebijakan Resmi | ZUGOCAM",
  description:
    "Syarat & Ketentuan, Kebijakan Privasi, Informasi Pengiriman, Metode Pembayaran, serta Kebijakan Garansi & Retur ZUGOCAM.",
};

/**
 * Halaman Kebijakan Resmi ZUGOCAM.
 */
export default function HalamanKebijakan() {
  return (
    <Suspense
      fallback={
        <div className="container-zugocam py-16 text-xs text-[#525866]">
          <T>{"Memuat halaman kebijakan..."}</T>
        </div>
      }
    >
      <KontenKebijakan />
    </Suspense>
  );
}

import type { Metadata } from "next";

import { PusatBantuanHub } from "@/components/informasi/pusat-bantuan-hub";

export const metadata: Metadata = {
  title: "Pusat Bantuan | ZUGOCAM",
  description:
    "Temukan panduan belanja kamera & lensa, metode pembayaran, informasi pengiriman, FAQ, garansi resmi, dan kanal dukungan pelanggan ZUGOCAM.",
};

/**
 * Halaman hub Pusat Bantuan ZUGOCAM yang menghubungkan panduan cepat,
 * FAQ, kontak support, pelacakan pesanan, dan kebijakan resmi.
 */
export default function HalamanPusatBantuan() {
  return <PusatBantuanHub />;
}

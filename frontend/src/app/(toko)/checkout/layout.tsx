import type { ReactNode } from "react";

import { buatMetadataHalaman } from "@/lib/seo-server";

export const metadata = buatMetadataHalaman({
  title: "Checkout Pesanan",
  description:
    "Lengkapi alamat pengiriman, gunakan kode voucher promo, dan selesaikan pesananmu di ZUGOCAM.",
  path: "/checkout",
  noIndex: true,
});

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return children;
}

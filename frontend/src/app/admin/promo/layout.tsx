import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Promo & Voucher");

export default function PromoAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

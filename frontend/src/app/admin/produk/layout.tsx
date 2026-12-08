import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Manajemen Produk");

export default function ProdukAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

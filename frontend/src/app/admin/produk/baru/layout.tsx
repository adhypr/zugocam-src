import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Tambah Produk");

export default function TambahProdukAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

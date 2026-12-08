import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Edit Produk");

export default function EditProdukAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Manajemen Kategori");

export default function KategoriAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

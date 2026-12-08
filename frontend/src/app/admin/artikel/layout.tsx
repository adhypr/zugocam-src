import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Kelola Artikel");

export default function ArtikelAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

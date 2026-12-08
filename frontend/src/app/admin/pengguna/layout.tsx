import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Manajemen Pelanggan");

export default function PenggunaAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

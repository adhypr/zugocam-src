import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Manajemen Pesanan");

export default function PesananAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

import type { ReactNode } from "react";

import { buatMetadataAdmin } from "@/components/admin/admin-judul";

export const metadata = buatMetadataAdmin("Pengaturan Admin");

export default function PengaturanAdminLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return children;
}

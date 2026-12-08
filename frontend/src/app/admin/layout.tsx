import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { ADMIN_TITLE_SUFFIX } from "@/components/admin/admin-judul";

export const metadata: Metadata = {
  title: {
    absolute: `Dashboard Admin | ${ADMIN_TITLE_SUFFIX}`,
  },
  description:
    "Panel administrasi back-office ZUGOCAM untuk mengelola produk, pesanan, artikel, pelanggan, promo, dan pengaturan toko.",
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLayoutProps {
  readonly children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return <AdminShell>{children}</AdminShell>;
}

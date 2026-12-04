import type {
  ReactNode,
} from "react";

import { SidebarAdmin } from "@/components/admin/sidebar-admin";

import { HeaderAdmin } from "@/components/admin/header-admin";

// Properti layout admin.
interface AdminLayoutProps {
  readonly children: ReactNode;
}

// Layout bersama seluruh halaman admin.
export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-neutral-50">
      <SidebarAdmin />

      <div className="min-h-screen lg:pl-64">
        <HeaderAdmin />

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}

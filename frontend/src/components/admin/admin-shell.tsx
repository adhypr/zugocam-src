"use client";

import { useState, type ReactNode } from "react";

import { HeaderAdmin } from "@/components/admin/header-admin";
import { SidebarAdmin } from "@/components/admin/sidebar-admin";

interface AdminShellProps {
  readonly children: ReactNode;
}

/**
 * Kerangka antarmuka admin back-office.
 */
export function AdminShell({ children }: AdminShellProps) {
  const [menuMobileTerbuka, setMenuMobileTerbuka] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#171717]">
      <HeaderAdmin
        menuTerbuka={menuMobileTerbuka}
        onToggleMenu={() => setMenuMobileTerbuka((prev) => !prev)}
      />

      <div className="flex min-h-[calc(100vh-4rem)]">
        <SidebarAdmin
          terbukaMobile={menuMobileTerbuka}
          onTutupMobile={() => setMenuMobileTerbuka(false)}
        />

        <main className="min-w-0 flex-1 px-4 py-6 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

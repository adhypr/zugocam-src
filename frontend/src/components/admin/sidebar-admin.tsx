"use client";

import Link from "next/link";

import {
  usePathname,
} from "next/navigation";

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Newspaper,
  Store,
  Camera,
  Users,
  Settings,
  ChevronRight,
} from "lucide-react";

// Navigasi utama administrator.
const NAVIGASI_ADMIN = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Produk",
    href: "/admin/produk",
    icon: Package,
  },
  {
    label: "Pesanan",
    href: "/admin/pesanan",
    icon: ShoppingCart,
  },
  {
    label: "Artikel",
    href: "/admin/artikel",
    icon: Newspaper,
  },
  {
    label: "Pelanggan",
    href: "/admin/pengguna",
    icon: Users,
  },
] as const;

// Sidebar admin.
export function SidebarAdmin() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-neutral-200 bg-white lg:flex">
      {/* Identitas brand. */}
      <div className="flex h-20 items-center gap-3 border-b border-neutral-100 px-6">
        <div className="flex size-10 items-center justify-center rounded-xl bg-yellow-400 text-neutral-950">
          <Camera className="size-5" />
        </div>

        <div>
          <p className="text-lg font-black tracking-tight text-neutral-950">
            ZUGOCAM
          </p>

          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-neutral-400">
            Administration
          </p>
        </div>
      </div>

      {/* Navigasi. */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
          Workspace
        </p>

        {NAVIGASI_ADMIN.map((item) => {
          const Icon = item.icon;

          const aktif =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={aktif ? "page" : undefined}
              className={`group flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-semibold transition ${
                aktif
                  ? "bg-yellow-100 text-neutral-950"
                  : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
              }`}
            >
              <Icon
                className={`size-4 ${
                  aktif
                    ? "text-yellow-800"
                    : "text-neutral-400 group-hover:text-neutral-700"
                }`}
              />

              <span className="flex-1">
                {item.label}
              </span>

              {aktif && (
                <ChevronRight className="size-4 text-yellow-800" />
              )}
            </Link>
          );
        })}

        <div className="my-6 border-t border-neutral-100" />

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
          Pengaturan
        </p>

        <Link
          href="/"
          className="flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-semibold text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
        >
          <Store className="size-4 text-neutral-400" />
          Lihat toko
        </Link>

        <Link
          href="/admin/pengaturan"
          className="flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-semibold text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
        >
          <Settings className="size-4 text-neutral-400" />
          Pengaturan
        </Link>
      </nav>

      {/* Identitas footer. */}
      <div className="border-t border-neutral-100 p-4">
        <div className="rounded-xl bg-neutral-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
            Zugocam Admin
          </p>

          <p className="mt-1 text-xs font-semibold text-neutral-800">
            Management workspace
          </p>

          <p className="mt-1 text-[10px] text-neutral-400">
            Dashboard operasional toko
          </p>
        </div>
      </div>
    </aside>
  );
}

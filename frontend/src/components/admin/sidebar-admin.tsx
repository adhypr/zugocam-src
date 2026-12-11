"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

import {
  IkonZugocam,
  type NamaIkonZugocam,
} from "@/components/ui/ikon-zugocam";

interface SidebarAdminProps {
  readonly terbukaMobile?: boolean;
  readonly onTutupMobile?: () => void;
}

const MENU_UTAMA = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: "dashboard",
    exact: true,
  },
  {
    label: "Klaim Garansi",
    href: "/admin/klaim-garansi",
    icon: "garansi",
    exact: false,
  },
  {
    label: "Retur & Refund",
    href: "/admin/retur-refund",
    icon: "retur",
    exact: false,
  },
  {
    label: "Produk",
    href: "/admin/produk",
    icon: "produkAsli",
    exact: false,
  },
  {
    label: "Pesanan",
    href: "/admin/pesanan",
    icon: "pesanan",
    exact: false,
  },
  {
    label: "Artikel",
    href: "/admin/artikel",
    icon: "artikel",
    exact: false,
  },
  {
    label: "Pelanggan",
    href: "/admin/pengguna",
    icon: "profil",
    exact: false,
  },
] as const;

const MENU_KATALOG_PROMO = [
  {
    label: "Kategori",
    href: "/admin/kategori",
    icon: "kategori",
    exact: false,
  },
  {
    label: "Promo & Voucher",
    href: "/admin/promo",
    icon: "promo",
    exact: false,
  },
] as const;

function KontenNavigasi({
  pathname,
  onNavigate,
}: {
  readonly pathname: string;
  readonly onNavigate?: () => void;
}) {
  function renderItem(item: {
    readonly label: string;
    readonly href: string;
    readonly icon: NamaIkonZugocam;
    readonly exact: boolean;
  }) {
    const aktif = item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

    return (
      <Link
        key={item.href}
        href={item.href}
        {...(onNavigate ? { onClick: onNavigate } : {})}
        aria-current={aktif ? "page" : undefined}
        className={`group flex h-11 items-center gap-3 rounded-none border px-3 text-xs transition ${
          aktif
            ? "border-[#171717] bg-[#FFD400] font-black text-[#171717] shadow-[2px_2px_0px_0px_#171717]"
            : "border-transparent font-semibold text-[#525252] hover:border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#171717]"
        }`}
      >
        <IkonZugocam nama={item.icon} ukuran={30} />
        <span className="flex-1 truncate">{item.label}</span>
        {aktif ? <ChevronRight className="size-3.5 text-[#171717]" /> : null}
      </Link>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between bg-white">
      <nav aria-label="Navigasi Admin" className="space-y-6 p-4">
        <div className="space-y-1">
          <p className="mb-2 px-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#9CA3AF]">
            Menu Utama
          </p>
          {MENU_UTAMA.map(renderItem)}
        </div>

        <div className="space-y-1 border-t border-[#E5E7EB] pt-4">
          <p className="mb-2 px-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#9CA3AF]">
            Katalog &amp; Promo
          </p>
          {MENU_KATALOG_PROMO.map(renderItem)}
        </div>

        <div className="space-y-1 border-t border-[#E5E7EB] pt-4">
          <p className="mb-2 px-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#9CA3AF]">
            Sistem
          </p>
          {renderItem({
            label: "Pengaturan",
            href: "/admin/pengaturan",
            icon: "pengaturan",
            exact: false,
          })}
          <Link
            href="/"
            {...(onNavigate ? { onClick: onNavigate } : {})}
            className="flex h-11 items-center gap-3 rounded-none border border-transparent px-3 text-xs font-semibold text-[#525252] transition hover:border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#171717]"
          >
            <IkonZugocam nama="toko" ukuran={30} />
            <span>Kembali ke Toko</span>
          </Link>
        </div>
      </nav>

      <div className="border-t border-[#E5E7EB] p-4">
        <div className="rounded-none border border-[#171717] bg-[#F9FAFB] p-3">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#9A7D00]">
            ZUGOCAM BACK-OFFICE
          </p>
          <p className="mt-1 text-xs font-bold text-[#171717]">
            Operasional Toko
          </p>
          <p className="mt-0.5 text-[10px] text-[#737373]">
            Terhubung API v1 real-time
          </p>
        </div>
      </div>
    </div>
  );
}

export function SidebarAdmin({
  terbukaMobile = false,
  onTutupMobile,
}: SidebarAdminProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Sidebar Desktop */}
      <aside className="hidden w-60 shrink-0 border-r border-[#E5E7EB] bg-white lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
          <KontenNavigasi pathname={pathname} />
        </div>
      </aside>

      {/* Drawer Mobile */}
      {terbukaMobile && onTutupMobile ? (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 lg:hidden"
          onClick={onTutupMobile}
        >
          <aside
            className="h-full w-64 overflow-y-auto border-r-2 border-[#171717] bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            <KontenNavigasi pathname={pathname} onNavigate={onTutupMobile} />
          </aside>
        </div>
      ) : null}
    </>
  );
}

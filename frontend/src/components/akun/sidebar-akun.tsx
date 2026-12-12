"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, LogOut, Shield } from "lucide-react";

export const MENU_AKUN = [
  {
    href: "/akun",
    label: "Dashboard",
    icon: "dashboard",
    exact: true,
  },
  {
    href: "/akun/klaim-garansi",
    label: "Klaim Garansi",
    icon: "garansi",
    exact: false,
  },
  {
    href: "/akun/profil-saya",
    label: "Profil Saya",
    icon: "profil",
    exact: false,
  },
  {
    href: "/akun/alamat-saya",
    label: "Alamat Saya",
    icon: "alamat",
    exact: false,
  },
  {
    href: "/akun/pesanan-saya",
    label: "Pesanan Saya",
    icon: "pesanan",
    exact: false,
  },
  {
    href: "/akun/lacak-pesanan",
    label: "Lacak Pesanan",
    icon: "pelacakan",
    exact: false,
  },
  {
    href: "/akun/review-saya",
    label: "Review Saya",
    icon: "ulasan",
    exact: false,
  },
  {
    href: "/akun/pengembalian-refund",
    label: "Pengembalian & Refund",
    icon: "retur",
    exact: false,
  },
  {
    href: "/akun/notifikasi",
    label: "Notifikasi",
    icon: "notifikasi",
    exact: false,
    showBadge: true,
  },
  {
    href: "/akun/keamanan-akun",
    label: "Keamanan Akun",
    icon: "garansi",
    exact: false,
  },
  {
    href: "/akun/pengaturan",
    label: "Pengaturan",
    icon: "pengaturan",
    exact: false,
  },
] as const;

export function getLabelHalamanAkun(pathname: string): string {
  const cocok = MENU_AKUN.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href),
  );
  return cocok?.label ?? "Dashboard";
}

interface SidebarAkunProps {
  readonly nama: string;
  readonly email: string;
  readonly isAdmin: boolean;
  readonly jumlahNotifikasi: number;
  readonly sedangLogout: boolean;
  readonly onLogout: () => void;
}

export function SidebarAkun({
  nama,
  email,
  isAdmin,
  jumlahNotifikasi,
  sedangLogout,
  onLogout,
}: SidebarAkunProps) {
  const { t } = useBahasa();

  const pathname = usePathname();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  useEffect(() => {
    const label = getLabelHalamanAkun(pathname);
    document.title = `${label} — Akun Saya | ZUGOCAM`;
  }, [pathname]);

  return (
    <aside className="rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
      {/* Header Profil Singkat */}
      <div className="flex items-center gap-3 border-b border-[#E5E7EB] p-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-none bg-[#E5E7EB] text-[#404040]">
          <IkonZugocam nama="profil" ukuran={56} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-black text-[#171717]">{nama}</p>
          <p className="truncate text-[11px] text-[#737373]">{email}</p>
          <span className="mt-1.5 inline-flex items-center gap-1 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
            <CheckCircle2 className="size-3 fill-[#16A34A] text-white" />
            <span>
              <T>{"Akun Terverifikasi"}</T>
            </span>
          </span>
        </div>
      </div>

      <button
        type="button"
        aria-expanded={menuTerbuka}
        aria-controls="menu-akun-mobile"
        onClick={() => setMenuTerbuka((v) => !v)}
        className="flex min-h-11 w-full items-center justify-between gap-3 bg-[#FFD400] px-4 text-sm font-bold lg:hidden"
      >
        <span>
          <T>Menu Akun</T> · <T>{getLabelHalamanAkun(pathname)}</T>
        </span>
        <ChevronDown size={18} className={menuTerbuka ? "rotate-180" : ""} />
      </button>
      <div
        id="menu-akun-mobile"
        className={`${menuTerbuka ? "block" : "hidden"} lg:block`}
      >
        {/* Daftar Menu Navigasi (Route Next.js Asli) */}
        <nav aria-label={t("Navigasi akun saya")} className="py-1.5">
          {MENU_AKUN.map((item) => {
            const aktif = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuTerbuka(false)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs transition ${
                  aktif
                    ? "bg-[#FFD400] font-black text-[#171717]"
                    : "font-semibold text-[#262626] hover:bg-[#F9FAFB] hover:text-[#171717]"
                }`}
              >
                <IkonZugocam nama={item.icon} ukuran={32} />
                <span className="flex-1 truncate">
                  <T>{item.label}</T>
                </span>
                {"showBadge" in item &&
                  item.showBadge &&
                  jumlahNotifikasi > 0 && (
                    <span className="flex min-w-5 items-center justify-center bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-black leading-none text-white">
                      {jumlahNotifikasi}
                    </span>
                  )}
              </Link>
            );
          })}
        </nav>

        {/* Tombol Logout */}
        <div className="border-t border-[#E5E7EB] p-1.5">
          {isAdmin && (
            <Link
              href="/admin"
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs font-bold text-[#171717] transition hover:bg-[#FFFBDB]"
            >
              <Shield className="size-4 shrink-0" />
              <span>
                <T>{"Masuk ke Backstore"}</T>
              </span>
            </Link>
          )}
          <button
            type="button"
            disabled={sedangLogout}
            onClick={onLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs font-semibold text-[#262626] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <LogOut className="size-4 shrink-0" />
            <span>
              <T>{sedangLogout ? "Keluar..." : "Keluar (Logout)"}</T>
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}

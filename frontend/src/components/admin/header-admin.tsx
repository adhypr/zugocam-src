"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Bell,
  Camera,
  ExternalLink,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import { useProfilPengguna } from "@/features/pengguna/pengguna.hooks";

interface HeaderAdminProps {
  readonly menuTerbuka?: boolean;
  readonly onToggleMenu?: () => void;
}

const JUDUL_HALAMAN: Record<string, string> = {
  "/admin": "Dashboard Admin",
  "/admin/produk": "Manajemen Produk",
  "/admin/pesanan": "Manajemen Pesanan",
  "/admin/artikel": "Kelola Artikel",
  "/admin/pengguna": "Kelola Pelanggan",
  "/admin/kategori": "Kategori Produk",
  "/admin/promo": "Promo & Voucher",
  "/admin/pengaturan": "Pengaturan Toko & Sistem",
};

function ambilJudulHalaman(pathname: string): string {
  if (JUDUL_HALAMAN[pathname]) {
    return JUDUL_HALAMAN[pathname];
  }

  if (pathname.startsWith("/admin/produk/")) return "Detail & Editor Produk";
  if (pathname.startsWith("/admin/pesanan/")) return "Detail Pesanan";
  if (pathname.startsWith("/admin/artikel/")) return "Editor Artikel";

  return "Admin Back-Office";
}

export function HeaderAdmin({
  menuTerbuka = false,
  onToggleMenu,
}: HeaderAdminProps) {
  const pathname = usePathname();
  const router = useRouter();
  const profilQuery = useProfilPengguna();
  const [kataKunci, setKataKunci] = useState("");

  const profil = profilQuery.data?.data;
  const judul = ambilJudulHalaman(pathname);

  function handleCari(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = kataKunci.trim();
    if (!q) return;

    if (q.toUpperCase().startsWith("ZGO-") || q.startsWith("#")) {
      const bersih = q.replace(/^#/, "");
      router.push(`/admin/pesanan?search=${encodeURIComponent(bersih)}`);
      return;
    }

    if (pathname.startsWith("/admin/artikel")) {
      router.push(`/admin/artikel?search=${encodeURIComponent(q)}`);
      return;
    }

    if (pathname.startsWith("/admin/pengguna")) {
      router.push(`/admin/pengguna?search=${encodeURIComponent(q)}`);
      return;
    }

    router.push(`/admin/produk?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#171717] text-white">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        {/* Kiri: Hamburger Mobile + Logo Brand */}
        <div className="flex items-center gap-3">
          {onToggleMenu ? (
            <button
              type="button"
              onClick={onToggleMenu}
              aria-label={menuTerbuka ? "Tutup navigasi" : "Buka navigasi"}
              className="flex size-9 items-center justify-center rounded-none border border-white/20 text-white transition hover:border-[#FFD400] hover:text-[#FFD400] lg:hidden"
            >
              {menuTerbuka ? (
                <X className="size-4" />
              ) : (
                <Menu className="size-4" />
              )}
            </button>
          ) : null}

          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
              <Camera className="size-5 stroke-[2.25]" />
            </span>
            <div className="flex items-center gap-2">
              <span className="text-base font-black tracking-tight text-white">
                ZUGOCAM
              </span>
              <span className="hidden h-4 w-px bg-white/25 sm:inline-block" />
              <span className="hidden text-[11px] font-bold uppercase tracking-widest text-neutral-300 sm:inline-block">
                ADMIN BACK-OFFICE
              </span>
            </div>
          </Link>
        </div>

        {/* Tengah: Global Search */}
        <form
          onSubmit={handleCari}
          className="hidden max-w-md flex-1 md:flex"
          role="search"
        >
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute left-3 size-4 text-neutral-400" />
            <input
              type="search"
              value={kataKunci}
              onChange={(event) => setKataKunci(event.target.value)}
              placeholder="Cari produk, pesanan (#ZGO-), atau artikel..."
              className="h-9 w-full rounded-none border border-white/15 bg-white pl-9 pr-3 text-xs font-medium text-[#171717] placeholder:text-neutral-500 focus:border-[#FFD400] focus:outline-none"
            />
          </div>
        </form>

        {/* Kanan: Lihat Toko + Notifikasi + Profil Admin */}
        <div className="flex items-center gap-2.5">
          <span className="hidden text-[11px] font-bold text-neutral-400 xl:inline-block">
            {judul}
          </span>

          <Link
            href="/"
            className="hidden h-9 items-center gap-1.5 rounded-none border border-white/20 px-3 text-[11px] font-bold text-neutral-200 transition hover:border-[#FFD400] hover:text-[#FFD400] sm:inline-flex"
          >
            <span>Lihat Toko</span>
            <ExternalLink className="size-3.5" />
          </Link>

          <Link
            href="/admin/pesanan"
            aria-label="Cek pesanan terbaru"
            title="Cek pesanan terbaru"
            className="relative flex size-9 items-center justify-center rounded-none border border-white/20 text-neutral-200 transition hover:border-[#FFD400] hover:text-[#FFD400]"
          >
            <Bell className="size-4" />
            <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[#FFD400]" />
          </Link>

          <Link
            href="/admin/pengaturan"
            className="flex items-center gap-2 rounded-none border border-white/20 bg-white/5 px-2.5 py-1.5 transition hover:border-[#FFD400]"
          >
            <span className="flex size-6 items-center justify-center bg-[#FFD400] text-[#171717]">
              <ShieldCheck className="size-3.5" />
            </span>
            <div className="hidden text-left leading-tight sm:block">
              <p className="max-w-28 truncate text-[11px] font-black text-white">
                {profil?.name ?? "Admin"}
              </p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[#FFD400]">
                {profil?.role ?? "ADMIN"}
              </p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}

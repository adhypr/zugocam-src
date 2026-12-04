"use client";

import {
  usePathname,
} from "next/navigation";

import {
  Bell,
  ShieldCheck,
} from "lucide-react";

// Mengubah URL menjadi judul halaman.
function ambilJudulHalaman(
  pathname: string,
): string {
  const daftarJudul: Record<string, string> = {
    "/admin": "Dashboard",
    "/admin/produk": "Manajemen Produk",
    "/admin/pesanan": "Manajemen Pesanan",
    "/admin/artikel": "Manajemen Artikel",
    "/admin/pengguna": "Manajemen Pelanggan",
    "/admin/pengaturan": "Pengaturan",
  };

  if (daftarJudul[pathname]) {
    return daftarJudul[pathname];
  }

  if (pathname.startsWith("/admin/produk/")) {
    return "Detail Produk";
  }

  if (pathname.startsWith("/admin/pesanan/")) {
    return "Detail Pesanan";
  }

  if (pathname.startsWith("/admin/artikel/")) {
    return "Detail Artikel";
  }

  return "Admin Panel";
}

// Header workspace admin.
export function HeaderAdmin() {
  const pathname = usePathname();

  const judul = ambilJudulHalaman(pathname);

  const tanggal = new Intl.DateTimeFormat(
    "id-ID",
    {
      dateStyle: "full",
    },
  ).format(new Date());

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-neutral-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
          ZUGOCAM ADMIN
        </p>

        <h1 className="mt-1 text-base font-extrabold text-neutral-950">
          {judul}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <p className="hidden text-right text-[11px] text-neutral-400 md:block">
          {tanggal}
        </p>

        <button
          type="button"
          aria-label="Notifikasi"
          title="Notifikasi"
          className="relative flex size-10 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100"
        >
          <Bell className="size-4" />

          <span className="absolute right-2 top-2 size-1.5 rounded-full bg-yellow-500" />
        </button>

        <div className="flex size-10 items-center justify-center rounded-xl bg-neutral-950 text-yellow-400">
          <ShieldCheck className="size-5" />
        </div>
      </div>
    </header>
  );
}

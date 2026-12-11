import type { Metadata } from "next";

export const ADMIN_TITLE_SUFFIX = "ZUGOCAM Admin";

const JUDUL_HALAMAN_ADMIN: Record<string, string> = {
  "/admin/klaim-garansi": "Klaim Garansi",
  "/admin/retur-refund": "Retur & Refund",
  "/admin": "Dashboard Admin",
  "/admin/produk": "Manajemen Produk",
  "/admin/produk/baru": "Tambah Produk",
  "/admin/pesanan": "Manajemen Pesanan",
  "/admin/artikel": "Kelola Artikel",
  "/admin/pengguna": "Manajemen Pelanggan",
  "/admin/kategori": "Manajemen Kategori",
  "/admin/promo": "Promo & Voucher",
  "/admin/pengaturan": "Pengaturan Admin",
};

/**
 * Menentukan judul halaman admin yang ringkas berdasarkan pathname aktif.
 */
export function ambilJudulHalamanAdmin(pathname: string): string {
  const pathBersih =
    pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  if (JUDUL_HALAMAN_ADMIN[pathBersih]) {
    return JUDUL_HALAMAN_ADMIN[pathBersih];
  }

  if (pathBersih.startsWith("/admin/produk/")) {
    return pathBersih.endsWith("/edit")
      ? "Edit Produk"
      : "Detail & Editor Produk";
  }

  if (pathBersih.startsWith("/admin/pesanan/")) {
    return "Detail Pesanan";
  }

  if (pathBersih.startsWith("/admin/artikel/")) {
    return "Editor Artikel";
  }

  if (pathBersih.startsWith("/admin/pengguna/")) {
    return "Detail Pelanggan";
  }

  return "Admin Back-Office";
}

/**
 * Memformat title tab browser untuk area administrator.
 */
export function formatTitleTabAdmin(judul: string): string {
  return `${judul} | ${ADMIN_TITLE_SUFFIX}`;
}

/**
 * Membuat objek Metadata Next.js untuk layout segmen admin.
 */
export function buatMetadataAdmin(judul: string): Metadata {
  return {
    title: {
      absolute: formatTitleTabAdmin(judul),
    },
  };
}

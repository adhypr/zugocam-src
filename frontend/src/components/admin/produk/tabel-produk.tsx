"use client";

import Image from "next/image";

import {
  Eye,
  Image as ImageIcon,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";

// Data produk yang digunakan tabel admin.
export interface ProdukAdmin {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  categoryName: string;
  price: string | number;
  stock: number;
  imageUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

// Properti tabel produk.
interface TabelProdukProps {
  readonly items: readonly ProdukAdmin[];
  readonly isLoading?: boolean;
  readonly onEdit: (produk: ProdukAdmin) => void;
  readonly onView?: (produk: ProdukAdmin) => void;
  readonly onToggleStatus: (produk: ProdukAdmin) => void;
  readonly onDelete: (produk: ProdukAdmin) => void;
}

// Format Rupiah.
function formatRupiah(nilai: string | number): string {
  const angka = Number(nilai);

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(angka) ? angka : 0);
}

// Menampilkan status produk.
function StatusProduk({
  aktif,
}: {
  readonly aktif: boolean;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold ${
        aktif
          ? "bg-green-100 text-green-800"
          : "bg-neutral-100 text-neutral-500"
      }`}
    >
      {aktif ? "Aktif" : "Nonaktif"}
    </span>
  );
}

// Tabel manajemen produk.
export function TabelProduk({
  items,
  isLoading = false,
  onEdit,
  onView,
  onToggleStatus,
  onDelete,
}: TabelProdukProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse rounded-xl bg-neutral-100"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
        <ImageIcon className="mx-auto size-9 text-neutral-300" />

        <h3 className="mt-4 text-base font-extrabold text-neutral-900">
          Produk belum tersedia
        </h3>

        <p className="mt-2 text-xs text-neutral-500">
          Produk yang ditambahkan akan muncul pada daftar ini.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-extrabold text-neutral-950">
            Daftar produk
          </h2>

          <p className="mt-1 text-[11px] text-neutral-400">
            {items.length} produk pada halaman ini
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-237.5 border-collapse text-left">
          <thead>
            <tr className="bg-neutral-50 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              <th className="px-5 py-4">Produk</th>
              <th className="px-5 py-4">Kategori</th>
              <th className="px-5 py-4">Harga</th>
              <th className="px-5 py-4">Stok</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100">
            {items.map((produk) => (
              <tr
                key={produk.id}
                className="transition hover:bg-neutral-50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">
                      {produk.imageUrl ? (
                        <Image
                          src={produk.imageUrl}
                          alt={produk.name}
                          fill
                          sizes="48px"
                          unoptimized
                          className="object-contain p-1"
                        />
                      ) : (
                        <ImageIcon className="size-5 text-neutral-300" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="max-w-64 truncate text-xs font-bold text-neutral-900">
                        {produk.name}
                      </p>

                      <p className="mt-1 text-[10px] text-neutral-400">
                        {produk.brand || "Tanpa merek"} · {produk.sku}
                      </p>

                      {produk.isFeatured && (
                        <span className="mt-1 inline-flex rounded bg-yellow-100 px-2 py-0.5 text-[9px] font-bold text-yellow-800">
                          Unggulan
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-xs text-neutral-600">
                  {produk.categoryName}
                </td>

                <td className="px-5 py-4 text-xs font-bold tabular-nums text-neutral-900">
                  {formatRupiah(produk.price)}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      produk.stock <= 5
                        ? "text-red-600"
                        : "text-neutral-800"
                    }`}
                  >
                    {produk.stock}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <StatusProduk aktif={produk.isActive} />
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    {onView && (
                      <button
                        type="button"
                        onClick={() => onView(produk)}
                        aria-label={`Lihat ${produk.name}`}
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        <Eye className="size-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onEdit(produk)}
                      aria-label={`Ubah ${produk.name}`}
                      className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-yellow-100 hover:text-yellow-800"
                    >
                      <Pencil className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(produk)}
                      aria-label={`${produk.isActive ? "Nonaktifkan" : "Aktifkan"} ${produk.name}`}
                      className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                    >
                      <Power className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(produk)}
                      aria-label={`Hapus ${produk.name}`}
                      className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

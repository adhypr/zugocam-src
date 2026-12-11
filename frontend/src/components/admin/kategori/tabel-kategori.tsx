"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import Image from "next/image";

import { Image as ImageIcon, Pencil, Power, Trash2 } from "lucide-react";

// Data kategori admin.
export interface KategoriAdmin {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  productsCount: number;
  createdAt: string;
}

// Properti tabel kategori.
interface TabelKategoriProps {
  readonly items: readonly KategoriAdmin[];
  readonly isLoading?: boolean;
  readonly onEdit: (kategori: KategoriAdmin) => void;
  readonly onToggleStatus: (kategori: KategoriAdmin) => void;
  readonly onDelete: (kategori: KategoriAdmin) => void;
}

// Tabel kategori.
export function TabelKategori({
  items,
  isLoading = false,
  onEdit,
  onToggleStatus,
  onDelete,
}: TabelKategoriProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_, index) => (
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
        <IkonZugocam nama="aksesori" ukuran={96} className="mx-auto" />

        <h3 className="mt-4 text-base font-extrabold text-neutral-900">
          Belum ada kategori
        </h3>

        <p className="mt-2 text-xs text-neutral-500">
          Kategori yang dibuat akan muncul di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-5 py-4">
        <h2 className="text-sm font-extrabold text-neutral-950">
          Daftar kategori
        </h2>

        <p className="mt-1 text-[11px] text-neutral-400">
          {items.length} kategori
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-195 text-left">
          <thead>
            <tr className="bg-neutral-50 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              <th className="px-5 py-4">Kategori</th>
              <th className="px-5 py-4">Slug</th>
              <th className="px-5 py-4">Jumlah produk</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-neutral-100">
            {items.map((kategori) => (
              <tr key={kategori.id} className="hover:bg-neutral-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">
                      {kategori.imageUrl ? (
                        <Image
                          src={kategori.imageUrl}
                          alt={kategori.name}
                          fill
                          unoptimized
                          sizes="44px"
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon className="size-5 text-neutral-300" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-900">
                        {kategori.name}
                      </p>

                      <p className="mt-1 max-w-64 truncate text-[10px] text-neutral-400">
                        {kategori.description || "Tidak ada deskripsi"}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-xs text-neutral-500">
                  {kategori.slug}
                </td>

                <td className="px-5 py-4 text-xs font-bold tabular-nums text-neutral-800">
                  {kategori.productsCount}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                      kategori.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {kategori.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(kategori)}
                      aria-label={`Ubah ${kategori.name}`}
                      className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-yellow-100 hover:text-yellow-800"
                    >
                      <Pencil className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(kategori)}
                      aria-label={`Ubah status ${kategori.name}`}
                      className="flex size-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                    >
                      <Power className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(kategori)}
                      aria-label={`Hapus ${kategori.name}`}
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

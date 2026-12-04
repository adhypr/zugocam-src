"use client";

import Link from "next/link";

import {
  Plus,
  Package,
  Pencil,
  Trash2,
  RefreshCw,
  PackageSearch,
} from "lucide-react";

import { toast } from "sonner";

import { formatRupiah } from "@/lib/format-rupiah";

import {
  useDaftarProdukAdmin,
  useNonaktifkanProduk,
} from "@/features/produk/produk.hooks";

export default function AdminProdukPage() {
  const produkQuery = useDaftarProdukAdmin({
    page: 1,
    limit: 50,
    sort: "newest",
  });

  const nonaktifkan = useNonaktifkanProduk();

  const produk = produkQuery.data?.data ?? [];

  async function handleNonaktifkan(
    id: string,
    nama: string,
  ) {
    const konfirmasi = window.confirm(
      `Nonaktifkan produk "${nama}"? Produk tidak akan tampil di katalog pelanggan.`,
    );

    if (!konfirmasi) return;

    try {
      await nonaktifkan.mutateAsync(id);

      toast.success("Produk berhasil dinonaktifkan.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menonaktifkan produk.",
      );
    }
  }

  // Menentukan tampilan daftar produk berdasarkan kondisi query.
  const kontenTabelProduk = (() => {
    if (produkQuery.isLoading) {
      return (
        <div className="p-10 text-center text-sm text-[#737987]">
          Memuat produk...
        </div>
      );
    }

    if (produkQuery.isError) {
      return (
        <div className="p-10 text-center">
          <p className="font-bold text-red-600">
            Gagal memuat data produk.
          </p>

          <button
            type="button"
            onClick={() => void produkQuery.refetch()}
            className="mt-3 text-sm font-bold text-[#927500]"
          >
            Coba Lagi
          </button>
        </div>
      );
    }

    if (produk.length === 0) {
      return (
        <div className="p-10 text-center">
          <PackageSearch
            size={42}
            className="mx-auto text-[#B5BAC4]"
          />

          <p className="mt-4 font-bold text-[#171717]">
            Belum ada produk.
          </p>

          <p className="mt-2 text-sm text-[#737987]">
            Tambahkan produk pertama ZUGOCAM.
          </p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-212.5 text-left text-sm">
          <thead className="bg-[#F4F5F7] text-xs uppercase tracking-wider text-[#737987]">
            <tr>
              <th className="px-5 py-4">Produk</th>
              <th className="px-5 py-4">SKU</th>
              <th className="px-5 py-4">Kategori</th>
              <th className="px-5 py-4">Harga</th>
              <th className="px-5 py-4">Stok</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {produk.map((item) => (
              <tr
                key={item.id}
                className="border-t border-[#E5E7EB]"
              >
                <td className="px-5 py-4">
                  <p className="max-w-52 truncate font-bold text-[#171717]">
                    {item.name}
                  </p>

                  <p className="mt-1 text-xs text-[#858B96]">
                    {item.brand ?? "Tanpa merek"}
                  </p>
                </td>

                <td className="px-5 py-4 font-mono text-xs">
                  {item.sku}
                </td>

                <td className="px-5 py-4">
                  {item.category.name}
                </td>

                <td className="px-5 py-4 font-bold">
                  {formatRupiah(item.price)}
                </td>

                <td className="px-5 py-4">
                  {item.stock}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      item.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {item.isActive
                      ? "Aktif"
                      : "Nonaktif"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/produk/${item.id}/edit`}
                      aria-label={`Edit ${item.name}`}
                      className="flex size-9 items-center justify-center rounded-lg border border-[#E5E7EB] hover:bg-[#FFF5B8]"
                    >
                      <Pencil size={16} />
                    </Link>

                    <button
                      type="button"
                      disabled={
                        !item.isActive ||
                        nonaktifkan.isPending
                      }
                      onClick={() =>
                        void handleNonaktifkan(
                          item.id,
                          item.name,
                        )
                      }
                      aria-label={`Nonaktifkan ${item.name}`}
                      className="flex size-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-red-600 hover:bg-red-50 disabled:opacity-30"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  })();

  return (
    <section className="min-h-screen bg-[#F4F5F7] px-4 py-10 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#A48600]">
              Administration
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-[#171717]">
              Manajemen Produk
            </h1>

            <p className="mt-2 text-sm text-[#737987]">
              Kelola katalog kamera dan perlengkapan ZUGOCAM.
            </p>
          </div>

          <Link
            href="/admin/produk/baru"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#FFD400] px-5 text-sm font-bold text-[#171717] transition-colors hover:bg-[#E9BD00]"
          >
            <Plus size={19} />
            Tambah Produk
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-[#FFD400]">
              <Package size={23} />
            </span>

            <p className="mt-5 text-sm text-[#737987]">
              Total Produk
            </p>

            <p className="mt-1 text-3xl font-black text-[#171717]">
              {produkQuery.isLoading
                ? "—"
                : produkQuery.data?.meta.totalItems ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <PackageSearch size={23} />
            </span>

            <p className="mt-5 text-sm text-[#737987]">
              Produk Aktif
            </p>

            <p className="mt-1 text-3xl font-black text-[#171717]">
              {produkQuery.isLoading
                ? "—"
                : produk.filter((item) => item.isActive).length}
            </p>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] p-5">
            <h2 className="font-black text-[#171717]">
              Daftar Produk
            </h2>

            <button
              type="button"
              onClick={() => void produkQuery.refetch()}
              disabled={produkQuery.isFetching}
              aria-label="Muat ulang produk"
              className="flex size-10 items-center justify-center rounded-xl border border-[#E5E7EB] hover:bg-[#F4F5F7]"
            >
              <RefreshCw
                size={17}
                className={
                  produkQuery.isFetching
                    ? "animate-spin"
                    : ""
                }
              />
            </button>
          </div>

          {kontenTabelProduk}
        </div>
      </div>
    </section>
  );
}

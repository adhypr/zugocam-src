"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Package,
  PackageSearch,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useDaftarKategori } from "@/features/kategori/kategori.hooks";
import {
  useDaftarProdukAdmin,
  useNonaktifkanProduk,
} from "@/features/produk/produk.hooks";
import { formatRupiah } from "@/lib/format-rupiah";

const PER_HALAMAN = 10;

function KontenAdminProduk() {
  const searchParams = useSearchParams();
  const queryUrl = searchParams.get("q") ?? "";

  const [cari, setCari] = useState(queryUrl);
  const [kategoriFilter, setKategoriFilter] = useState("semua");
  const [brandFilter, setBrandFilter] = useState("semua");
  const [statusFilter, setStatusFilter] = useState<
    "semua" | "aktif" | "nonaktif"
  >("semua");
  const [halaman, setHalaman] = useState(1);

  useEffect(() => {
    if (queryUrl) {
      setCari(queryUrl);
      setHalaman(1);
    }
  }, [queryUrl]);

  const produkQuery = useDaftarProdukAdmin({
    page: 1,
    limit: 100,
    sort: "newest",
  });
  const kategoriQuery = useDaftarKategori({ limit: 100, sort: "name_asc" });
  const nonaktifkan = useNonaktifkanProduk();

  const semuaProduk = produkQuery.data?.data ?? [];
  const daftarKategori = kategoriQuery.data?.data ?? [];

  const daftarBrand = useMemo(() => {
    const setBrand = new Set<string>();
    for (const item of semuaProduk) {
      if (item.brand?.trim()) {
        setBrand.add(item.brand.trim());
      }
    }
    return Array.from(setBrand).sort((a, b) => a.localeCompare(b));
  }, [semuaProduk]);

  const produkTerfilter = useMemo(() => {
    const q = cari.trim().toLowerCase();

    return semuaProduk.filter((item) => {
      if (kategoriFilter !== "semua" && item.category.slug !== kategoriFilter) {
        return false;
      }
      if (
        brandFilter !== "semua" &&
        (item.brand?.trim() ?? "") !== brandFilter
      ) {
        return false;
      }
      if (statusFilter === "aktif" && !item.isActive) return false;
      if (statusFilter === "nonaktif" && item.isActive) return false;

      if (!q) return true;

      return [item.name, item.sku, item.brand ?? "", item.category.name]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [semuaProduk, cari, kategoriFilter, brandFilter, statusFilter]);

  const totalHalaman = Math.max(
    1,
    Math.ceil(produkTerfilter.length / PER_HALAMAN),
  );
  const halamanAktif = Math.min(halaman, totalHalaman);
  const indeksAwal = (halamanAktif - 1) * PER_HALAMAN;
  const produkDitampilkan = produkTerfilter.slice(
    indeksAwal,
    indeksAwal + PER_HALAMAN,
  );

  async function handleNonaktifkan(id: string, nama: string) {
    const konfirmasi = window.confirm(
      `Nonaktifkan produk "${nama}"? Produk tidak akan tampil di katalog pelanggan.`,
    );
    if (!konfirmasi) return;

    try {
      await nonaktifkan.mutateAsync(id);
      toast.success("Produk berhasil dinonaktifkan.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menonaktifkan produk.",
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Judul + Tombol Tambah */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              Manajemen Produk
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#525252] sm:text-sm">
            Kelola katalog kamera, lensa, drone, harga, stok, dan status
            penjualan ZUGOCAM.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void produkQuery.refetch()}
            disabled={produkQuery.isFetching}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-3.5 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F4F5F7] disabled:opacity-50"
          >
            <RefreshCw
              className={`size-3.5 ${produkQuery.isFetching ? "animate-spin" : ""}`}
            />
            <span>Segarkan</span>
          </button>

          <Link
            href="/admin/produk/baru"
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] shadow-[3px_3px_0px_0px_#171717] transition hover:bg-[#E5BE00]"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>Tambah Produk</span>
          </Link>
        </div>
      </section>

      {/* Baris Filter */}
      <section className="grid gap-3 rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717] md:grid-cols-[1.5fr_repeat(3,minmax(0,1fr))]">
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 size-4 text-[#737373]" />
          <input
            type="search"
            value={cari}
            onChange={(event) => {
              setCari(event.target.value);
              setHalaman(1);
            }}
            placeholder="Cari nama produk, SKU, atau brand..."
            className="h-10 w-full rounded-none border border-[#171717] bg-[#F9FAFB] pl-9 pr-3 text-xs font-medium text-[#171717] placeholder:text-[#9CA3AF] focus:bg-white focus:outline-none"
          />
        </label>

        <select
          value={kategoriFilter}
          onChange={(event) => {
            setKategoriFilter(event.target.value);
            setHalaman(1);
          }}
          aria-label="Filter kategori"
          className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
        >
          <option value="semua">Kategori: Semua Kategori</option>
          {daftarKategori.map((kat) => (
            <option key={kat.id} value={kat.slug}>
              {kat.name}
            </option>
          ))}
        </select>

        <select
          value={brandFilter}
          onChange={(event) => {
            setBrandFilter(event.target.value);
            setHalaman(1);
          }}
          aria-label="Filter brand"
          className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
        >
          <option value="semua">Brand: Semua Brand</option>
          {daftarBrand.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(
              event.target.value as "semua" | "aktif" | "nonaktif",
            );
            setHalaman(1);
          }}
          aria-label="Filter status produk"
          className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
        >
          <option value="semua">Status: Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
      </section>

      {/* Tabel Produk */}
      <section className="overflow-hidden rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
        {produkQuery.isLoading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="h-14 animate-pulse bg-[#F4F5F7]" />
            ))}
          </div>
        ) : produkQuery.isError ? (
          <div className="p-10 text-center">
            <p className="text-sm font-black uppercase text-red-600">
              Gagal memuat data produk.
            </p>
            <p className="mt-1 text-xs text-[#525252]">
              {produkQuery.error instanceof Error
                ? produkQuery.error.message
                : "Periksa koneksi backend dan sesi admin."}
            </p>
            <button
              type="button"
              onClick={() => void produkQuery.refetch()}
              className="mt-3 inline-flex h-9 items-center border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717]"
            >
              Coba Lagi
            </button>
          </div>
        ) : produkDitampilkan.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <PackageSearch className="mx-auto size-10 text-[#9CA3AF]" />
            <p className="mt-3 text-sm font-black uppercase text-[#171717]">
              Produk Tidak Ditemukan
            </p>
            <p className="mt-1 text-xs text-[#737373]">
              Coba ubah filter pencarian atau tambahkan produk baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#171717] bg-[#F4F5F7] text-[10px] font-black uppercase tracking-wider text-[#525252]">
                  <th className="w-12 px-4 py-3.5 text-center">No</th>
                  <th className="px-4 py-3.5">Produk &amp; SKU</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Brand</th>
                  <th className="px-4 py-3.5">Harga</th>
                  <th className="px-4 py-3.5 text-center">Stok</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E5E7EB]">
                {produkDitampilkan.map((item, idx) => (
                  <tr key={item.id} className="transition hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 text-center font-mono font-bold text-[#737373]">
                      {indeksAwal + idx + 1}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative flex size-11 shrink-0 items-center justify-center border border-[#E5E7EB] bg-[#F9FAFB]">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              sizes="44px"
                              unoptimized
                              className="object-contain p-0.5"
                            />
                          ) : (
                            <Package className="size-5 text-[#9CA3AF]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/produk/${encodeURIComponent(item.id)}/edit`}
                            className="line-clamp-1 font-black text-[#171717] hover:underline"
                          >
                            {item.name}
                          </Link>
                          <p className="font-mono text-[10px] text-[#737373]">
                            SKU: {item.sku}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 font-semibold text-[#404040]">
                      {item.category.name}
                    </td>

                    <td className="px-4 py-3 text-[#525252]">
                      {item.brand ?? "-"}
                    </td>

                    <td className="px-4 py-3 font-black tabular-nums text-[#171717]">
                      {formatRupiah(item.price)}
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block min-w-10 px-2 py-0.5 font-mono text-[11px] font-black tabular-nums ${
                          item.stock === 0
                            ? "bg-red-100 text-red-700"
                            : item.stock <= 5
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {item.stock}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 text-[10px] font-black uppercase ${
                          item.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {item.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/produk/${encodeURIComponent(item.slug)}`}
                          target="_blank"
                          title="Lihat di halaman toko"
                          className="flex size-8 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:text-[#171717]"
                        >
                          <Eye className="size-3.5" />
                        </Link>

                        <Link
                          href={`/admin/produk/${encodeURIComponent(item.id)}/edit`}
                          title="Edit produk"
                          className="flex size-8 items-center justify-center rounded-none border border-[#E5E7EB] bg-white text-[#525252] transition hover:border-[#171717] hover:bg-[#FFD400] hover:text-[#171717]"
                        >
                          <Pencil className="size-3.5" />
                        </Link>

                        {item.isActive ? (
                          <button
                            type="button"
                            disabled={nonaktifkan.isPending}
                            onClick={() =>
                              void handleNonaktifkan(item.id, item.name)
                            }
                            title="Nonaktifkan produk"
                            className="flex size-8 items-center justify-center rounded-none border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {produkTerfilter.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-xs">
            <p className="text-[#525252]">
              Menampilkan{" "}
              <strong className="font-black text-[#171717]">
                {indeksAwal + 1}–
                {Math.min(indeksAwal + PER_HALAMAN, produkTerfilter.length)}
              </strong>{" "}
              dari{" "}
              <strong className="font-black text-[#171717]">
                {produkTerfilter.length}
              </strong>{" "}
              produk
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={halamanAktif <= 1}
                onClick={() => setHalaman((p) => Math.max(1, p - 1))}
                aria-label="Halaman sebelumnya"
                className="flex size-8 items-center justify-center rounded-none border border-[#171717] bg-white text-[#171717] disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
              </button>

              {Array.from({ length: totalHalaman }, (_, i) => i + 1).map(
                (nomor) => (
                  <button
                    key={nomor}
                    type="button"
                    onClick={() => setHalaman(nomor)}
                    className={`flex size-8 items-center justify-center rounded-none border text-xs font-black ${
                      nomor === halamanAktif
                        ? "border-[#171717] bg-[#FFD400] text-[#171717]"
                        : "border-[#D4D4D4] bg-white text-[#525252] hover:border-[#171717]"
                    }`}
                  >
                    {nomor}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={halamanAktif >= totalHalaman}
                onClick={() => setHalaman((p) => Math.min(totalHalaman, p + 1))}
                aria-label="Halaman berikutnya"
                className="flex size-8 items-center justify-center rounded-none border border-[#171717] bg-white text-[#171717] disabled:opacity-40"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default function AdminProdukPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-none border border-[#171717] bg-white p-10 text-center text-xs font-bold uppercase text-[#525252]">
          Memuat manajemen produk...
        </div>
      }
    >
      <KontenAdminProduk />
    </Suspense>
  );
}

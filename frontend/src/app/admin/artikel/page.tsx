"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  AlertCircle,
  BookOpen,
  ExternalLink,
  FileEdit,
  FileText,
  FolderOpen,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

import { KartuStatistik } from "@/components/admin/kartu-statistik";
import { ModalArtikelAdmin } from "@/components/admin/artikel/modal-artikel-admin";
import {
  useBuatArtikelAdmin,
  useDaftarArtikelAdmin,
  useHapusArtikelAdmin,
  useUbahArtikelAdmin,
} from "@/features/artikel/artikel.hooks";
import { ApiError } from "@/lib/api-client";
import type {
  ArtikelAdmin,
  ArtikelAdminInput,
  StatusArtikel,
} from "@/features/artikel/artikel.types";

function formatTanggalSingkat(tanggal: string | null): string {
  if (!tanggal) return "Belum dijadwalkan";

  const parsed = new Date(tanggal);
  if (Number.isNaN(parsed.getTime())) {
    return tanggal;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

/**
 * Halaman manajemen artikel admin yang terhubung langsung ke API backend (/admin/articles).
 */
export default function AdminArtikelPage() {
  const [pencarianInput, setPencarianInput] = useState("");
  const [pencarian, setPencarian] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | StatusArtikel>(
    "ALL",
  );
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [artikelTerpilih, setArtikelTerpilih] = useState<ArtikelAdmin | null>(
    null,
  );
  const [konfirmasiHapusId, setKonfirmasiHapusId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setPencarian(pencarianInput.trim());
    }, 250);

    return () => clearTimeout(timer);
  }, [pencarianInput]);

  const { data, isLoading, isError, error, refetch } = useDaftarArtikelAdmin({
    page: 1,
    limit: 50,
    status: statusFilter,
    ...(pencarian ? { search: pencarian } : {}),
  });

  const buatArtikel = useBuatArtikelAdmin();
  const ubahArtikel = useUbahArtikelAdmin();
  const hapusArtikel = useHapusArtikelAdmin();

  const daftarArtikel = data?.data ?? [];
  const stats = data?.stats ?? { total: 0, published: 0, draft: 0 };
  const jumlahKategori = new Set(
    daftarArtikel
      .map((item) => item.category?.trim())
      .filter((kat): kat is string => Boolean(kat)),
  ).size;
  const sedangMenyimpan = buatArtikel.isPending || ubahArtikel.isPending;

  function bukaBuatBaru() {
    setArtikelTerpilih(null);
    setModalTerbuka(true);
  }

  function bukaEdit(item: ArtikelAdmin) {
    setArtikelTerpilih(item);
    setModalTerbuka(true);
  }

  function tutupModal() {
    setArtikelTerpilih(null);
    setModalTerbuka(false);
  }

  async function simpanArtikel(payload: ArtikelAdminInput) {
    try {
      if (artikelTerpilih) {
        await ubahArtikel.mutateAsync({
          id: artikelTerpilih.id,
          payload,
        });
      } else {
        await buatArtikel.mutateAsync(payload);
      }

      tutupModal();
    } catch {
      // Notifikasi error sudah ditangani pada mutation hooks.
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              Kelola Artikel
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#525252] sm:text-sm">
            Kelola artikel, panduan memilih gear, dan informasi terbaru untuk
            halaman <code className="font-mono font-bold">/artikel</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/artikel"
            target="_blank"
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F4F5F7]"
          >
            <span>Lihat /artikel</span>
            <ExternalLink className="size-3.5" />
          </Link>

          <button
            type="button"
            onClick={bukaBuatBaru}
            className="inline-flex h-10 items-center gap-1.5 rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] shadow-[3px_3px_0px_0px_#171717] transition hover:bg-[#E5BE00]"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>Tulis Artikel</span>
          </button>
        </div>
      </header>

      {/* 4 Kartu Statistik Artikel */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KartuStatistik
          title="Total Artikel"
          value={isLoading ? "—" : stats.total.toLocaleString("id-ID")}
          description="Seluruh artikel tersimpan"
          icon={Newspaper}
          illustration="artikel"
        />
        <KartuStatistik
          title="Dipublikasikan"
          value={isLoading ? "—" : stats.published.toLocaleString("id-ID")}
          description="Tayang di halaman publik"
          icon={BookOpen}
          illustration="artikelTerbit"
        />
        <KartuStatistik
          title="Draft"
          value={isLoading ? "—" : stats.draft.toLocaleString("id-ID")}
          description="Menunggu penyuntingan"
          icon={FileEdit}
          illustration="artikel"
        />
        <KartuStatistik
          title="Kategori Artikel"
          value={isLoading ? "—" : jumlahKategori.toLocaleString("id-ID")}
          description="Topik artikel aktif"
          icon={FolderOpen}
          illustration="kategori"
        />
      </div>

      {/* Filter Toolbar */}
      <div className="grid gap-3 rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717] sm:grid-cols-[1.6fr_1fr]">
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 size-4 text-[#737373]" />
          <input
            type="text"
            value={pencarianInput}
            onChange={(event) => setPencarianInput(event.target.value)}
            placeholder="Cari judul, slug, atau kategori artikel..."
            className="h-10 w-full rounded-none border border-[#171717] bg-[#F9FAFB] pl-9 pr-3 text-xs font-medium text-[#171717] placeholder:text-[#9CA3AF] focus:bg-white focus:outline-none"
          />
        </label>

        <select
          aria-label="Filter status artikel"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as "ALL" | StatusArtikel)
          }
          className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
        >
          <option value="ALL">Status: Semua Status</option>
          <option value="PUBLISHED">Dipublikasikan</option>
          <option value="DRAFT">Draft</option>
        </select>
      </div>

      {isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>
              {error instanceof ApiError && error.status === 404
                ? "Endpoint /api/v1/admin/articles belum tersedia di server backend (404). Hubungi tim backend untuk mengaktifkan modul admin artikel."
                : error instanceof Error
                  ? error.message
                  : "Gagal memuat daftar artikel admin. Pastikan backend aktif dan akun memiliki role ADMIN."}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-bold text-red-700 shadow-2xs hover:bg-red-100"
          >
            <RefreshCw className="size-3.5" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Daftar Kartu Artikel */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      ) : !isError && daftarArtikel.length === 0 ? (
        <div className="space-y-2 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <FileText className="mx-auto size-9 text-gray-300" />
          <p className="text-sm font-bold text-[#171717]">
            {stats.total === 0
              ? "Belum ada artikel"
              : "Tidak ada artikel yang cocok dengan filter"}
          </p>
          <p className="text-xs text-gray-500">
            {stats.total === 0
              ? 'Klik tombol "Tulis Artikel Baru" di atas untuk menambahkan artikel pertama.'
              : "Coba ubah kata kunci pencarian atau filter status."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {daftarArtikel.map((item) => {
            const sedangKonfirmasi = konfirmasiHapusId === item.id;
            const terbit = item.status === "PUBLISHED";

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717]"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[#171717] px-2 py-0.5 text-[10px] font-black tracking-wide text-[#FFD400]">
                        {item.category || "UMUM"}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                          terbit
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {terbit ? "Dipublikasikan" : "Draft"}
                      </span>
                    </div>

                    <span className="shrink-0 text-[11px] font-semibold text-gray-400">
                      {formatTanggalSingkat(item.publishedAt)}
                    </span>
                  </div>

                  <h2 className="text-sm font-extrabold leading-snug text-[#171717]">
                    {item.title}
                  </h2>

                  <p className="line-clamp-2 text-xs leading-relaxed text-gray-500">
                    {item.excerpt || item.content}
                  </p>

                  <p className="truncate font-mono text-[10px] text-gray-400">
                    /artikel/{item.slug} ·{" "}
                    {item.author || "Tim Editorial ZUGOCAM"}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5">
                  {terbit ? (
                    <Link
                      href={`/artikel/${encodeURIComponent(item.slug)}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline"
                    >
                      <span>Buka Artikel</span>
                      <ExternalLink className="size-3" />
                    </Link>
                  ) : (
                    <span className="text-[11px] font-semibold text-gray-400">
                      Belum tayang publik
                    </span>
                  )}

                  {sedangKonfirmasi ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={hapusArtikel.isPending}
                        onClick={() => {
                          hapusArtikel.mutate(item.id, {
                            onSuccess: () => setKonfirmasiHapusId(null),
                          });
                        }}
                        className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white disabled:opacity-50"
                      >
                        {hapusArtikel.isPending ? "..." : "Hapus"}
                      </button>
                      <button
                        type="button"
                        disabled={hapusArtikel.isPending}
                        onClick={() => setKonfirmasiHapusId(null)}
                        className="rounded-lg bg-gray-100 px-2.5 py-1 text-[11px] font-bold text-gray-600"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => bukaEdit(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[11px] font-bold text-[#171717] transition-colors hover:bg-gray-50"
                      >
                        <Pencil className="size-3" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setKonfirmasiHapusId(item.id)}
                        aria-label={`Hapus ${item.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ModalArtikelAdmin
        open={modalTerbuka}
        artikelEdit={artikelTerpilih}
        isPending={sedangMenyimpan}
        onClose={tutupModal}
        onSubmit={simpanArtikel}
      />
    </div>
  );
}

"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { useState } from "react";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";

import { KartuStatistik } from "@/components/admin/kartu-statistik";
import { ModalDetailPengguna } from "@/components/admin/pengguna/modal-detail-pengguna";
import { ApiError } from "@/lib/api-client";
import {
  useDaftarPenggunaAdmin,
  useProfilPengguna,
  useUbahStatusPenggunaAdmin,
} from "@/features/pengguna/pengguna.hooks";
import type { FilterPenggunaAdmin } from "@/features/pengguna/pengguna.types";

const BATAS_PER_HALAMAN = 15;

function formatTanggalWaktu(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "-";

  return `${new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)} WIB`;
}

export default function AdminPenggunaPage() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"ALL" | "ADMIN" | "CUSTOMER">("ALL");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [page, setPage] = useState(1);
  const [detailUserId, setDetailUserId] = useState<string | null>(null);

  const filter: FilterPenggunaAdmin = {
    page,
    limit: BATAS_PER_HALAMAN,
    search: search.trim(),
    role,
    status,
  };

  const penggunaQuery = useDaftarPenggunaAdmin(filter);
  const profilSayaQuery = useProfilPengguna();
  const ubahStatusMutation = useUbahStatusPenggunaAdmin();

  const profilSayaId = profilSayaQuery.data?.data.id ?? null;
  const items = penggunaQuery.data?.data.items ?? [];
  const pagination = penggunaQuery.data?.data.pagination ?? {
    page: 1,
    limit: BATAS_PER_HALAMAN,
    totalItems: 0,
    totalPages: 1,
  };

  const indeksAwal =
    pagination.totalItems === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;
  const indeksAkhir = Math.min(
    pagination.page * pagination.limit,
    pagination.totalItems,
  );

  const jumlahPelanggan = items.filter(
    (item) => item.role === "CUSTOMER",
  ).length;
  const jumlahAdmin = items.filter(
    (item) => item.role === "ADMIN" || item.role === "SUPER_ADMIN",
  ).length;
  const jumlahAktif = items.filter((item) => item.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div>
        <div className="flex items-center gap-2.5">
          <span className="h-7 w-1.5 bg-[#FFD400]" />
          <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
            Kelola Pelanggan
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#525252] sm:text-sm">
          Kelola data akun pelanggan, hak akses role, dan status keaktifan
          pengguna ZUGOCAM.
        </p>
      </div>

      {/* 4 Kartu Statistik Pelanggan */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KartuStatistik
          title="Total Pengguna"
          value={pagination.totalItems.toLocaleString("id-ID")}
          description="Total akun terdaftar di sistem"
          icon={Users}
          illustration="profil"
        />
        <KartuStatistik
          title="Pelanggan (Halaman Ini)"
          value={jumlahPelanggan.toLocaleString("id-ID")}
          description="Akun pembeli terverifikasi"
          icon={User}
          illustration="profil"
        />
        <KartuStatistik
          title="Admin (Halaman Ini)"
          value={jumlahAdmin.toLocaleString("id-ID")}
          description="Pengelola back-office toko"
          icon={ShieldCheck}
          illustration="garansi"
        />
        <KartuStatistik
          title="Status Aktif"
          value={jumlahAktif.toLocaleString("id-ID")}
          description="Akun aktif pada halaman ini"
          icon={CheckCircle2}
        />
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="flex flex-col gap-3 rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717] sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Cari nama, email, atau nomor telepon..."
            className="h-10 w-full rounded-none border border-[#171717] bg-[#F9FAFB] pl-9 pr-4 text-xs font-medium text-[#171717] placeholder:text-[#9CA3AF] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter role pengguna"
            value={role}
            onChange={(event) => {
              setRole(event.target.value as "ALL" | "ADMIN" | "CUSTOMER");
              setPage(1);
            }}
            className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
          >
            <option value="ALL">Role: Semua Role</option>
            <option value="ADMIN">ADMIN</option>
            <option value="CUSTOMER">CUSTOMER</option>
          </select>

          <select
            aria-label="Filter status akun"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as "ALL" | "ACTIVE" | "INACTIVE");
              setPage(1);
            }}
            className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
          >
            <option value="ALL">Status: Semua Status</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">NONAKTIF</option>
          </select>
        </div>
      </div>

      {/* State Error */}
      {penggunaQuery.isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {penggunaQuery.error instanceof ApiError &&
              penggunaQuery.error.status === 404
                ? "Endpoint /api/v1/admin/users belum tersedia di server backend (404). Hubungi tim backend untuk mengaktifkan modul kelola pengguna."
                : penggunaQuery.error instanceof Error
                  ? penggunaQuery.error.message
                  : "Gagal memuat daftar pengguna."}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void penggunaQuery.refetch()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Tabel Pengguna */}
      <div className="overflow-hidden rounded-none border border-[#171717] bg-white shadow-[4px_4px_0px_0px_#171717]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#171717] bg-[#F4F5F7] text-[10px] font-black uppercase tracking-wider text-[#525252]">
                <th className="px-5 py-3.5">Pengguna</th>
                <th className="px-4 py-3.5">Telepon</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Terdaftar</th>
                <th className="px-4 py-3.5">Status Akun</th>
                <th className="px-5 py-3.5 text-right">Detail</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 text-sm">
              {penggunaQuery.isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gray-100" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 w-36 rounded bg-gray-100" />
                          <div className="h-3 w-44 rounded bg-gray-100" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-28 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-20 rounded-full bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-3.5 w-32 rounded bg-gray-100" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-7 w-28 rounded-full bg-gray-100" />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="ml-auto h-8 w-8 rounded-lg bg-gray-100" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <IkonZugocam nama="profil" ukuran={96} />
                      <p className="mt-3 text-sm font-bold text-[#171717]">
                        Belum ada pengguna yang cocok
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Coba ubah kata kunci pencarian atau filter role/status.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((pengguna) => {
                  const isAkunSendiri = pengguna.id === profilSayaId;
                  const isAdminRole =
                    pengguna.role === "ADMIN" ||
                    pengguna.role === "SUPER_ADMIN";

                  return (
                    <tr
                      key={pengguna.id}
                      className="transition-colors hover:bg-[#FAFAFB]"
                    >
                      {/* Pengguna */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[#9A7D00]">
                            {isAdminRole ? (
                              <Shield className="h-4 w-4" />
                            ) : (
                              <User className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#171717]">
                              {pengguna.name}
                            </p>
                            <p className="truncate text-xs text-gray-500">
                              {pengguna.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Telepon */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-gray-600">
                        {pengguna.phone ?? "-"}
                      </td>

                      {/* Role */}
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${
                            isAdminRole
                              ? "border-sky-200 bg-sky-50 text-sky-700"
                              : "border-gray-200 bg-gray-100 text-gray-700"
                          }`}
                        >
                          {pengguna.role}
                        </span>
                      </td>

                      {/* Terdaftar */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-gray-500">
                        {formatTanggalWaktu(pengguna.createdAt)}
                      </td>

                      {/* Status Akun */}
                      <td className="whitespace-nowrap px-4 py-3.5">
                        {isAkunSendiri ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                            <Lock className="h-3 w-3" />
                            ACTIVE (Terkunci)
                          </span>
                        ) : (
                          <select
                            aria-label={`Ubah status akun ${pengguna.name}`}
                            value={pengguna.isActive ? "ACTIVE" : "INACTIVE"}
                            disabled={ubahStatusMutation.isPending}
                            onChange={(event) => {
                              const nextActive =
                                event.target.value === "ACTIVE";
                              ubahStatusMutation.mutate({
                                userId: pengguna.id,
                                isActive: nextActive,
                              });
                            }}
                            className={`h-8 cursor-pointer rounded-full border px-3 text-[11px] font-bold transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                              pengguna.isActive
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            }`}
                          >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="INACTIVE">NONAKTIF</option>
                          </select>
                        )}
                      </td>

                      {/* Detail */}
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailUserId(pengguna.id)}
                          aria-label={`Lihat detail ${pengguna.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-[#171717]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Paginasi */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-3.5 text-xs text-gray-500">
          <p>
            Menampilkan{" "}
            <span className="font-bold text-[#171717]">
              {indeksAwal}–{indeksAkhir}
            </span>{" "}
            dari{" "}
            <span className="font-bold text-[#171717]">
              {pagination.totalItems}
            </span>{" "}
            pengguna
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              aria-label="Halaman sebelumnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="min-w-10 text-center font-bold text-[#171717]">
              {pagination.page}/{pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                setPage((prev) => Math.min(pagination.totalPages, prev + 1))
              }
              aria-label="Halaman berikutnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Detail Pengguna */}
      <ModalDetailPengguna
        userId={detailUserId}
        onClose={() => setDetailUserId(null)}
      />
    </div>
  );
}

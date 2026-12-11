"use client";

import { useState } from "react";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Gift,
  Search,
  Tag,
  X,
} from "lucide-react";

import { KartuStatistik } from "@/components/admin/kartu-statistik";
import { FormulirPromo } from "../../../components/admin/promo/formulir-promo";

import { TabelPromo } from "../../../components/admin/promo/tabel-promo";

import {
  useBuatPromo,
  useDaftarPromoAdmin,
  useNonaktifkanPromo,
  useUbahPromo,
} from "../../../features/promo/promo.hooks";

import type {
  CreatePromoPayload,
  PromoAdmin,
  PromoListQuery,
  PromoStatusFilter,
} from "../../../features/promo/promo.types";

const BATAS_PER_HALAMAN = 10;

export default function AdminPromoPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PromoStatusFilter>("ALL");

  const [formTerbuka, setFormTerbuka] = useState(false);

  const [promoTerpilih, setPromoTerpilih] = useState<PromoAdmin | null>(null);

  const trimmedSearch = search.trim();

  const query: PromoListQuery = {
    page,
    limit: BATAS_PER_HALAMAN,
    ...(trimmedSearch ? { search: trimmedSearch } : {}),
    status,
  };

  const daftarPromo = useDaftarPromoAdmin(query);

  const buatPromo = useBuatPromo();
  const ubahPromo = useUbahPromo();
  const nonaktifkanPromo = useNonaktifkanPromo();

  const data = daftarPromo.data;

  const sedangMenyimpan = buatPromo.isPending || ubahPromo.isPending;

  function bukaFormBuat(): void {
    setPromoTerpilih(null);
    setFormTerbuka(true);
  }

  function bukaFormEdit(promo: PromoAdmin): void {
    setPromoTerpilih(promo);
    setFormTerbuka(true);
  }

  function tutupForm(): void {
    setPromoTerpilih(null);
    setFormTerbuka(false);
  }

  async function simpanPromo(payload: CreatePromoPayload): Promise<void> {
    try {
      if (promoTerpilih) {
        await ubahPromo.mutateAsync({
          promoId: promoTerpilih.id,
          payload,
        });
      } else {
        await buatPromo.mutateAsync(payload);
      }

      tutupForm();
    } catch {
      // Error ditampilkan melalui notifikasi pada hooks.
    }
  }

  function konfirmasiNonaktifkan(promo: PromoAdmin): void {
    const disetujui = window.confirm(
      `Nonaktifkan promo "${promo.code}"?\n\nPromo ini tidak dapat digunakan pelanggan setelah dinonaktifkan.`,
    );

    if (!disetujui) {
      return;
    }

    nonaktifkanPromo.mutate(promo.id);
  }

  const totalHalaman = Math.max(1, data?.pagination.totalPages ?? 1);

  const totalPromo = data?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-1.5 bg-[#FFD400]" />
            <h1 className="text-2xl font-black uppercase tracking-tight text-[#171717]">
              Promo &amp; Voucher
            </h1>
          </div>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#525252] sm:text-sm">
            <Gift className="h-3.5 w-3.5 text-[#171717]" />
            <span>
              Kelola kode promo, diskon persentase, periode aktif, dan kuota
              penggunaan.
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={bukaFormBuat}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-none border border-[#171717] bg-[#FFD400] px-4 text-xs font-black uppercase text-[#171717] shadow-[3px_3px_0px_0px_#171717] transition hover:bg-[#E5BE00]"
        >
          <CirclePlus className="h-4 w-4 stroke-[2.5]" />
          <span>Buat Promo</span>
        </button>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KartuStatistik
          title="Total Promo"
          value={
            daftarPromo.isLoading ? "—" : totalPromo.toLocaleString("id-ID")
          }
          description="Seluruh voucher & promo tercatat"
          icon={Tag}
          illustration="promo"
        />

        <KartuStatistik
          title="Promo Aktif"
          value={
            data
              ? data.items
                  .filter((promo) => promo.isActive)
                  .length.toLocaleString("id-ID")
              : "—"
          }
          description="Aktif pada halaman ini"
          icon={CheckCircle2}
          illustration="promoAktif"
        />

        <KartuStatistik
          title="Penggunaan Promo"
          value={
            data
              ? data.items
                  .reduce((total, promo) => total + promo.usedCount, 0)
                  .toLocaleString("id-ID")
              : "—"
          }
          description="Akumulasi pemakaian di halaman ini"
          icon={Gift}
          illustration="hadiah"
        />
      </section>

      {formTerbuka && (
        <section className="rounded-none border-2 border-[#171717] bg-white p-5 shadow-[6px_6px_0px_0px_#171717] sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#9A7D00]">
                FORMULIR VOUCHER
              </p>
              <h2 className="mt-0.5 text-lg font-black uppercase text-[#171717]">
                {promoTerpilih ? "Edit Promo" : "Buat Promo Baru"}
              </h2>

              <p className="mt-1 text-xs text-[#525252]">
                Lengkapi informasi kode voucher, nominal potongan, dan periode
                berlaku.
              </p>
            </div>

            <button
              type="button"
              onClick={tutupForm}
              disabled={sedangMenyimpan}
              aria-label="Tutup formulir promo"
              className="flex size-8 items-center justify-center rounded-none border border-[#171717] bg-white text-[#171717] transition hover:bg-[#FFD400] disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <FormulirPromo
            key={promoTerpilih?.id ?? "promo-baru"}
            promo={promoTerpilih}
            isSubmitting={sedangMenyimpan}
            onSubmit={simpanPromo}
            onCancel={tutupForm}
          />
        </section>
      )}

      <section className="rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717] sm:p-5">
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
              Daftar Promo
            </h2>

            <p className="mt-0.5 text-xs text-[#525252]">
              Kelola semua penawaran promosi ZUGOCAM.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari kode atau nama promo..."
                className="h-10 w-full rounded-none border border-[#171717] bg-[#F9FAFB] pl-9 pr-3 text-xs font-medium text-[#171717] outline-none transition placeholder:text-[#9CA3AF] focus:bg-white sm:w-72"
              />
            </div>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as PromoStatusFilter);
                setPage(1);
              }}
              aria-label="Filter status promo"
              className="h-10 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] outline-none"
            >
              <option value="ALL">Status: Semua Status</option>
              <option value="ACTIVE">Aktif</option>
              <option value="INACTIVE">Nonaktif</option>
            </select>
          </div>
        </div>

        {daftarPromo.isError ? (
          <div className="rounded-none border border-red-300 bg-red-50 p-6 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-600" />

            <p className="mt-3 text-sm font-black uppercase text-red-800">
              Gagal Mengambil Daftar Promo
            </p>

            <p className="mt-1 text-xs text-red-700">
              {daftarPromo.error instanceof Error
                ? daftarPromo.error.message
                : "Periksa koneksi API dan hak akses administrator."}
            </p>

            <button
              type="button"
              onClick={() => void daftarPromo.refetch()}
              className="mt-4 rounded-none border border-[#171717] bg-[#FFD400] px-4 py-2 text-xs font-black uppercase text-[#171717] hover:bg-[#E5BE00]"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            <TabelPromo
              promos={data?.items ?? []}
              isLoading={daftarPromo.isLoading}
              isDeactivating={nonaktifkanPromo.isPending}
              onEdit={bukaFormEdit}
              onDeactivate={konfirmasiNonaktifkan}
            />

            <div className="mt-5 flex flex-col justify-between gap-3 border-t border-[#E5E7EB] pt-4 sm:flex-row sm:items-center">
              <p className="text-xs text-[#525252]">
                Menampilkan{" "}
                <strong className="font-black text-[#171717]">
                  {data?.items.length ?? 0}
                </strong>{" "}
                dari{" "}
                <strong className="font-black text-[#171717]">
                  {totalPromo}
                </strong>{" "}
                promo
              </p>

              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || daftarPromo.isFetching}
                  className="inline-flex h-8 items-center gap-1 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] transition hover:bg-[#F4F5F7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>

                <span className="min-w-12 text-center font-mono text-xs font-black text-[#171717]">
                  {page} / {totalHalaman}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(totalHalaman, current + 1))
                  }
                  disabled={page >= totalHalaman || daftarPromo.isFetching}
                  className="inline-flex h-8 items-center gap-1 rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] transition hover:bg-[#F4F5F7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

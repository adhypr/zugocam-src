"use client";

import {
  useState,
} from "react";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Gift,
  Search,
  X,
} from "lucide-react";

import {
  FormulirPromo,
} from "../../../components/admin/promo/formulir-promo";

import {
  TabelPromo,
} from "../../../components/admin/promo/tabel-promo";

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
  const [status, setStatus] =
    useState<PromoStatusFilter>("ALL");

  const [formTerbuka, setFormTerbuka] =
    useState(false);

  const [promoTerpilih, setPromoTerpilih] =
    useState<PromoAdmin | null>(null);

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

  const sedangMenyimpan =
    buatPromo.isPending || ubahPromo.isPending;

  function bukaFormBuat(): void {
    setPromoTerpilih(null);
    setFormTerbuka(true);
  }

  function bukaFormEdit(
    promo: PromoAdmin,
  ): void {
    setPromoTerpilih(promo);
    setFormTerbuka(true);
  }

  function tutupForm(): void {
    setPromoTerpilih(null);
    setFormTerbuka(false);
  }

  async function simpanPromo(
    payload: CreatePromoPayload,
  ): Promise<void> {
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

  function konfirmasiNonaktifkan(
    promo: PromoAdmin,
  ): void {
    const disetujui = window.confirm(
      `Nonaktifkan promo "${promo.code}"?\n\nPromo ini tidak dapat digunakan pelanggan setelah dinonaktifkan.`,
    );

    if (!disetujui) {
      return;
    }

    nonaktifkanPromo.mutate(promo.id);
  }

  const totalHalaman = Math.max(
    1,
    data?.pagination.totalPages ?? 1,
  );

  const totalPromo = data?.pagination.total ?? 0;

  return (
    <main className="min-h-screen bg-neutral-50 p-4 dark:bg-neutral-950 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400">
              <Gift className="h-4 w-4" />
              Manajemen Promosi
            </div>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
              Promo & Diskon
            </h1>

            <p className="mt-2 text-sm text-neutral-500">
              Kelola kode promo, diskon, periode, dan kuota penggunaan.
            </p>
          </div>

          <button
            type="button"
            onClick={bukaFormBuat}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-neutral-950 shadow-sm transition hover:bg-amber-300"
          >
            <CirclePlus className="h-5 w-5" />
            Buat Promo
          </button>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
            <p className="text-sm text-neutral-500">
              Total Promo
            </p>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-3xl font-black text-neutral-900 dark:text-white">
                {daftarPromo.isLoading
                  ? "—"
                  : totalPromo}
              </span>

              <div className="rounded-lg bg-amber-100 p-3 dark:bg-amber-950">
                <Gift className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
            <p className="text-sm text-neutral-500">
              Promo Aktif
            </p>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-3xl font-black text-emerald-600">
                {data?.items.filter(
                  (promo) => promo.isActive,
                ).length ?? "—"}
              </span>

              <div className="rounded-lg bg-emerald-100 p-3 dark:bg-emerald-950">
                <Gift className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>

            <p className="mt-2 text-xs text-neutral-500">
              Pada halaman saat ini.
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
            <p className="text-sm text-neutral-500">
              Penggunaan Promo
            </p>

            <div className="mt-2 flex items-center justify-between">
              <span className="text-3xl font-black text-neutral-900 dark:text-white">
                {data
                  ? data.items.reduce(
                      (total, promo) =>
                        total + promo.usedCount,
                      0,
                    )
                  : "—"}
              </span>

              <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-950">
                <Gift className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>

            <p className="mt-2 text-xs text-neutral-500">
              Akumulasi pada halaman saat ini.
            </p>
          </div>
        </section>

        {formTerbuka && (
          <section className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm dark:border-amber-900 dark:bg-neutral-900 sm:p-6">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                  {promoTerpilih
                    ? "Edit Promo"
                    : "Buat Promo Baru"}
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  Lengkapi informasi promo di bawah ini.
                </p>
              </div>

              <button
                type="button"
                onClick={tutupForm}
                disabled={sedangMenyimpan}
                aria-label="Tutup formulir promo"
                className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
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

        <section className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900 sm:p-5">
          <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-neutral-900 dark:text-white">
                Daftar Promo
              </h2>

              <p className="mt-1 text-xs text-neutral-500">
                Kelola semua penawaran promosi ZUGOCAM.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari kode atau nama promo..."
                  className="w-full rounded-lg border border-neutral-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white dark:focus:ring-amber-950 sm:w-72"
                />
              </div>

              <select
                value={status}
                onChange={(event) => {
                  setStatus(
                    event.target.value as PromoStatusFilter,
                  );

                  setPage(1);
                }}
                aria-label="Filter status promo"
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-700 outline-none focus:border-amber-500 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-300"
              >
                <option value="ALL">
                  Semua Status
                </option>

                <option value="ACTIVE">
                  Aktif
                </option>

                <option value="INACTIVE">
                  Nonaktif
                </option>
              </select>
            </div>
          </div>

          {daftarPromo.isError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900 dark:bg-rose-950/20">
              <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />

              <p className="mt-3 font-semibold text-rose-800 dark:text-rose-300">
                Gagal mengambil daftar promo
              </p>

              <p className="mt-1 text-sm text-rose-700 dark:text-rose-400">
                Periksa koneksi API dan hak akses administrator.
              </p>

              <button
                type="button"
                onClick={() => void daftarPromo.refetch()}
                className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Coba Lagi
              </button>
            </div>
          ) : (
            <>
              <TabelPromo
                promos={data?.items ?? []}
                isLoading={daftarPromo.isLoading}
                isDeactivating={
                  nonaktifkanPromo.isPending
                }
                onEdit={bukaFormEdit}
                onDeactivate={konfirmasiNonaktifkan}
              />

              <div className="mt-5 flex flex-col justify-between gap-3 border-t border-neutral-100 pt-4 dark:border-neutral-800 sm:flex-row sm:items-center">
                <p className="text-xs text-neutral-500">
                  Menampilkan {data?.items.length ?? 0}{" "}
                  dari {totalPromo} promo
                </p>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) =>
                        Math.max(1, current - 1),
                      )
                    }
                    disabled={
                      page <= 1 ||
                      daftarPromo.isFetching
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Sebelumnya
                  </button>

                  <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                    {page} / {totalHalaman}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) =>
                        Math.min(
                          totalHalaman,
                          current + 1,
                        ),
                      )
                    }
                    disabled={
                      page >= totalHalaman ||
                      daftarPromo.isFetching
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    Berikutnya
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <p className="text-center text-xs text-neutral-400">
          ZUGOCAM Admin · Manajemen Promo
        </p>
      </div>
    </main>
  );
}

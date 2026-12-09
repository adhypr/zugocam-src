"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";

import type { FormEvent } from "react";

import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  Save,
  X,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

import {
  useBuatAlamatPengguna,
  useDaftarAlamatPengguna,
  useHapusAlamatPengguna,
  useUbahAlamatPengguna,
} from "@/features/pengguna/pengguna.hooks";

import type {
  AlamatPengguna,
  BuatAlamatInput,
} from "@/features/pengguna/pengguna.types";

// Nilai awal formulir alamat.
const ALAMAT_AWAL: BuatAlamatInput = {
  label: "Rumah",
  recipientName: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  village: "",
  postalCode: "",
  addressLine: "",
  deliveryNote: "",
  isDefault: false,
};

// Formulir pengelolaan alamat pelanggan.
export function FormulirAlamat() {
  const { t } = useBahasa();

  const { data, isLoading, isError, refetch } = useDaftarAlamatPengguna();

  const tambahMutation = useBuatAlamatPengguna();

  const ubahMutation = useUbahAlamatPengguna();

  const hapusMutation = useHapusAlamatPengguna();

  const [form, setForm] = useState<BuatAlamatInput>(ALAMAT_AWAL);

  const [editingId, setEditingId] = useState<string | null>(null);

  const [formTerbuka, setFormTerbuka] = useState(false);

  const alamat = data?.data ?? [];

  const isPending =
    tambahMutation.isPending ||
    ubahMutation.isPending ||
    hapusMutation.isPending;

  // Memperbarui nilai form.
  function ubahField<K extends keyof BuatAlamatInput>(
    field: K,
    value: BuatAlamatInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Membuka formulir untuk alamat baru.
  function bukaFormBaru() {
    setEditingId(null);
    setForm({
      ...ALAMAT_AWAL,
      isDefault: alamat.length === 0,
    });
    setFormTerbuka(true);
  }

  // Membuka formulir pengeditan.
  function bukaFormEdit(item: AlamatPengguna) {
    setEditingId(item.id);

    setForm({
      label: item.label,
      recipientName: item.recipientName,
      phone: item.phone,
      province: item.province,
      city: item.city,
      district: item.district,
      village: item.village,
      postalCode: item.postalCode,
      addressLine: item.addressLine,
      deliveryNote: item.deliveryNote,
      isDefault: item.isDefault,
    });

    setFormTerbuka(true);
  }

  // Menutup formulir dan mengembalikan nilai awal.
  function tutupForm() {
    setFormTerbuka(false);
    setEditingId(null);
    setForm(ALAMAT_AWAL);
  }

  // Menyimpan alamat baru atau perubahan alamat.
  async function simpanAlamat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload: BuatAlamatInput = {
      ...form,
      label: form.label.trim(),
      recipientName: form.recipientName.trim(),
      phone: form.phone.trim(),
      province: form.province.trim(),
      city: form.city.trim(),
      district: form.district?.trim() || null,
      village: form.village?.trim() || null,
      postalCode: form.postalCode.trim(),
      addressLine: form.addressLine.trim(),
      deliveryNote: form.deliveryNote?.trim() || null,
    };

    try {
      if (editingId) {
        await ubahMutation.mutateAsync({
          addressId: editingId,
          payload,
        });

        toast.success(t("Alamat berhasil diperbarui."));
      } else {
        await tambahMutation.mutateAsync(payload);

        toast.success(t("Alamat berhasil ditambahkan."));
      }

      tutupForm();
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Alamat gagal disimpan."),
      );
    }
  }

  // Menghapus alamat setelah persetujuan.
  async function hapusAlamat(addressId: string) {
    const disetujui = window.confirm(
      "Apakah kamu yakin ingin menghapus alamat ini?",
    );

    if (!disetujui) {
      return;
    }

    try {
      await hapusMutation.mutateAsync(addressId);

      if (editingId === addressId) {
        tutupForm();
      }

      toast.success(t("Alamat berhasil dihapus."));
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Alamat gagal dihapus."),
      );
    }
  }

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="h-6 w-40 animate-pulse rounded bg-neutral-100" />
        <div className="mt-5 h-24 animate-pulse rounded-xl bg-neutral-100" />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-6">
        <p className="text-sm font-bold text-red-700">
          <T>{"Alamat belum dapat dimuat."}</T>
        </p>

        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-neutral-700"
        >
          <RefreshCw className="size-4" />
          <T>{"Coba lagi"}</T>
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
            <MapPin className="size-5" />
          </div>

          <div>
            <h2 className="text-base font-extrabold text-neutral-950">
              <T>{"Alamat pengiriman"}</T>
            </h2>

            <p className="mt-1 text-xs text-neutral-500">
              {alamat.length}
              <T>{" alamat tersimpan"}</T>
            </p>
          </div>
        </div>

        {!formTerbuka && (
          <button
            type="button"
            onClick={bukaFormBaru}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-4 text-xs font-bold text-neutral-950 transition hover:bg-yellow-300"
          >
            <Plus className="size-4" />
            <T>{"Tambah alamat"}</T>
          </button>
        )}
      </div>

      {/* Daftar alamat tersimpan. */}
      <div className="mt-5 space-y-3">
        {alamat.length === 0 && !formTerbuka && (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center">
            <MapPin className="mx-auto size-7 text-neutral-300" />

            <p className="mt-3 text-sm font-bold text-neutral-800">
              <T>{"Belum ada alamat"}</T>
            </p>

            <p className="mt-1 text-xs text-neutral-500">
              <T>{"Tambahkan alamat agar checkout lebih mudah."}</T>
            </p>
          </div>
        )}

        {alamat.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-neutral-200 p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-neutral-950">
                    <T>{item.label}</T>
                  </h3>

                  {item.isDefault && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-1 text-[10px] font-bold text-yellow-800">
                      <Star className="size-3" />
                      <T>{"Utama"}</T>
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs font-semibold text-neutral-800">
                  {item.recipientName}
                </p>

                <p className="mt-1 text-xs text-neutral-500">{item.phone}</p>

                <p className="mt-2 text-xs leading-6 text-neutral-600">
                  {item.addressLine}
                  <br />
                  {[
                    item.village,
                    item.district,
                    item.city,
                    item.province,
                    item.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                {item.deliveryNote && (
                  <p className="mt-2 text-[11px] text-neutral-400">
                    <T>{"Catatan: "}</T>
                    {item.deliveryNote}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    bukaFormEdit(item);
                  }}
                  disabled={isPending}
                  aria-label={t(`Ubah alamat ${item.label}`)}
                  className="flex size-9 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 disabled:opacity-50"
                >
                  <Pencil className="size-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void hapusAlamat(item.id);
                  }}
                  disabled={isPending}
                  aria-label={t(`Hapus alamat ${item.label}`)}
                  className="flex size-9 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Form tambah atau edit alamat. */}
      {formTerbuka && (
        <form
          onSubmit={(event) => {
            void simpanAlamat(event);
          }}
          className="mt-5 space-y-4 rounded-xl border border-yellow-200 bg-yellow-50/30 p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-extrabold text-neutral-950">
              <T>{editingId ? "Ubah alamat" : "Alamat baru"}</T>
            </h3>

            <button
              type="button"
              onClick={tutupForm}
              disabled={isPending}
              aria-label={t("Tutup formulir alamat")}
              className="flex size-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Label alamat"}</T>
              </span>

              <input
                value={form.label}
                onChange={(event) => {
                  ubahField("label", event.target.value);
                }}
                required
                maxLength={60}
                placeholder={t("Rumah / Kantor")}
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Nama penerima"}</T>
              </span>

              <input
                value={form.recipientName}
                onChange={(event) => {
                  ubahField("recipientName", event.target.value);
                }}
                required
                maxLength={120}
                autoComplete="name"
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Nomor telepon"}</T>
              </span>

              <input
                type="tel"
                value={form.phone}
                onChange={(event) => {
                  ubahField("phone", event.target.value);
                }}
                required
                minLength={8}
                maxLength={32}
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Provinsi"}</T>
              </span>

              <input
                value={form.province}
                onChange={(event) => {
                  ubahField("province", event.target.value);
                }}
                required
                maxLength={100}
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Kota / Kabupaten"}</T>
              </span>

              <input
                value={form.city}
                onChange={(event) => {
                  ubahField("city", event.target.value);
                }}
                required
                maxLength={100}
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Kecamatan"}</T>
              </span>

              <input
                value={form.district ?? ""}
                onChange={(event) => {
                  ubahField("district", event.target.value);
                }}
                maxLength={100}
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Kelurahan / Desa"}</T>
              </span>

              <input
                value={form.village ?? ""}
                onChange={(event) => {
                  ubahField("village", event.target.value);
                }}
                maxLength={100}
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Kode pos"}</T>
              </span>

              <input
                value={form.postalCode}
                onChange={(event) => {
                  ubahField("postalCode", event.target.value);
                }}
                required
                minLength={3}
                maxLength={10}
                disabled={isPending}
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Alamat lengkap"}</T>
              </span>

              <textarea
                value={form.addressLine}
                onChange={(event) => {
                  ubahField("addressLine", event.target.value);
                }}
                required
                minLength={8}
                maxLength={500}
                rows={3}
                disabled={isPending}
                placeholder={t("Nama jalan, nomor rumah, RT/RW, dan patokan.")}
                className="w-full resize-y rounded-lg border border-neutral-200 bg-white px-3 py-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>

            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-semibold text-neutral-700">
                <T>{"Catatan pengiriman"}</T>
              </span>

              <textarea
                value={form.deliveryNote ?? ""}
                onChange={(event) => {
                  ubahField("deliveryNote", event.target.value);
                }}
                maxLength={500}
                rows={2}
                disabled={isPending}
                placeholder={t("Opsional, misalnya rumah pagar hitam.")}
                className="w-full resize-y rounded-lg border border-neutral-200 bg-white px-3 py-3 text-sm outline-none focus:border-yellow-400"
              />
            </label>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-700">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(event) => {
                ubahField("isDefault", event.target.checked);
              }}
              disabled={isPending}
              className="size-4 accent-yellow-500"
            />
            <T>{"Jadikan alamat utama"}</T>
          </label>

          <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-4">
            <button
              type="button"
              onClick={tutupForm}
              disabled={isPending}
              className="h-10 rounded-xl border border-neutral-200 bg-white px-4 text-xs font-bold text-neutral-600 hover:bg-neutral-100"
            >
              <T>{"Batal"}</T>
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 hover:bg-yellow-300 disabled:opacity-50"
            >
              {isPending ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  <T>{"Menyimpan..."}</T>
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  <T>{"Simpan alamat"}</T>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import type { ChangeEvent } from "react";

import type { AlamatPesanan } from "@/features/pesanan/pesanan.types";

// Properti formulir alamat.
interface FormulirAlamatProps {
  value: AlamatPesanan;
  onChange: (value: AlamatPesanan) => void;
  disabled?: boolean;
}

// Formulir alamat pengiriman.
export function FormulirAlamat({
  value,
  onChange,
  disabled = false,
}: FormulirAlamatProps) {
  const { t } = useBahasa();

  // Memperbarui alamat berdasarkan nama field.
  function ubahField(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value: nilai } = event.target;

    const field = name as keyof AlamatPesanan;

    onChange({
      ...value,
      [field]: nilai,
    });
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-yellow-700">
          <T>{"Langkah 02"}</T>
        </p>

        <h2 className="mt-1 text-lg font-extrabold text-neutral-950">
          <T>{"Alamat pengiriman"}</T>
        </h2>

        <p className="mt-1 text-xs leading-5 text-neutral-500">
          <T>
            {
              "Isi alamat dengan lengkap agar pesanan dapat dikirim ke lokasi yang benar."
            }
          </T>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Nama penerima paket"}</T>
          </span>

          <input
            name="recipientName"
            value={value.recipientName}
            onChange={ubahField}
            required
            maxLength={120}
            disabled={disabled}
            placeholder={t("Nama penerima")}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Provinsi"}</T>
          </span>

          <input
            name="province"
            value={value.province}
            onChange={ubahField}
            required
            maxLength={100}
            disabled={disabled}
            placeholder={t("Provinsi")}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Kota / Kabupaten"}</T>
          </span>

          <input
            name="city"
            value={value.city}
            onChange={ubahField}
            required
            maxLength={100}
            disabled={disabled}
            placeholder={t("Kota atau kabupaten")}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Kecamatan"}</T>
          </span>

          <input
            name="district"
            value={value.district}
            onChange={ubahField}
            required
            maxLength={100}
            disabled={disabled}
            placeholder={t("Kecamatan")}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Kode pos"}</T>
          </span>

          <input
            name="postalCode"
            value={value.postalCode}
            onChange={ubahField}
            required
            minLength={3}
            maxLength={12}
            disabled={disabled}
            inputMode="numeric"
            placeholder={t("Kode pos")}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Alamat lengkap"}</T>
          </span>

          <textarea
            name="streetAddress"
            value={value.streetAddress}
            onChange={ubahField}
            required
            minLength={8}
            maxLength={500}
            disabled={disabled}
            rows={4}
            placeholder={t(
              "Nama jalan, nomor rumah, RT/RW, kelurahan, patokan lokasi...",
            )}
            className="w-full resize-y rounded-xl border border-neutral-200 px-3 py-3 text-sm leading-6 outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>
      </div>
    </section>
  );
}

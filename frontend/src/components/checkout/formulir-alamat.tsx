"use client";

import type {
  ChangeEvent,
} from "react";

import type {
  AlamatPesanan,
} from "@/features/pesanan/pesanan.types";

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
  // Memperbarui alamat berdasarkan nama field.
  function ubahField(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >,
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
          Langkah 02
        </p>

        <h2 className="mt-1 text-lg font-extrabold text-neutral-950">
          Alamat pengiriman
        </h2>

        <p className="mt-1 text-xs leading-5 text-neutral-500">
          Isi alamat dengan lengkap agar pesanan dapat
          dikirim ke lokasi yang benar.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nama penerima paket
          </span>

          <input
            name="recipientName"
            value={value.recipientName}
            onChange={ubahField}
            required
            maxLength={120}
            disabled={disabled}
            placeholder="Nama penerima"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Provinsi
          </span>

          <input
            name="province"
            value={value.province}
            onChange={ubahField}
            required
            maxLength={100}
            disabled={disabled}
            placeholder="Provinsi"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kota / Kabupaten
          </span>

          <input
            name="city"
            value={value.city}
            onChange={ubahField}
            required
            maxLength={100}
            disabled={disabled}
            placeholder="Kota atau kabupaten"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kecamatan
          </span>

          <input
            name="district"
            value={value.district}
            onChange={ubahField}
            required
            maxLength={100}
            disabled={disabled}
            placeholder="Kecamatan"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kode pos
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
            placeholder="Kode pos"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            Alamat lengkap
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
            placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, patokan lokasi..."
            className="w-full resize-y rounded-xl border border-neutral-200 px-3 py-3 text-sm leading-6 outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>
      </div>
    </section>
  );
}

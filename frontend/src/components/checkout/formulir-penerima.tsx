"use client";

import type {
  ChangeEvent,
} from "react";

// Informasi identitas penerima.
export interface DataPenerima {
  name: string;
  email: string;
  phone: string;
}

// Properti formulir penerima.
interface FormulirPenerimaProps {
  readonly value: DataPenerima;
  readonly onChange: (value: DataPenerima) => void;
  readonly disabled?: boolean;
}

// Formulir informasi pelanggan.
export function FormulirPenerima({
  value,
  onChange,
  disabled = false,
}: FormulirPenerimaProps) {
  // Memperbarui satu field tanpa menghapus field lainnya.
  function ubahField(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const { name, value: nilai } = event.target;

    if (
      name !== "name" &&
      name !== "email" &&
      name !== "phone"
    ) {
      return;
    }

    onChange({
      ...value,
      [name]: nilai,
    });
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-yellow-700">
          Langkah 01
        </p>

        <h2 className="mt-1 text-lg font-extrabold text-neutral-950">
          Informasi penerima
        </h2>

        <p className="mt-1 text-xs leading-5 text-neutral-500">
          Masukkan informasi yang dapat digunakan toko
          untuk menghubungimu.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nama lengkap
          </span>

          <input
            name="name"
            value={value.name}
            onChange={ubahField}
            required
            minLength={2}
            maxLength={120}
            disabled={disabled}
            autoComplete="name"
            placeholder="Nama penerima"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Email
          </span>

          <input
            type="email"
            name="email"
            value={value.email}
            onChange={ubahField}
            required
            maxLength={191}
            disabled={disabled}
            autoComplete="email"
            placeholder="nama@email.com"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nomor telepon
          </span>

          <input
            type="tel"
            name="phone"
            value={value.phone}
            onChange={ubahField}
            required
            minLength={8}
            maxLength={32}
            disabled={disabled}
            autoComplete="tel"
            placeholder="08xxxxxxxxxx"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>
      </div>
    </section>
  );
}

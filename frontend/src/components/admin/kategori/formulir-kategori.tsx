"use client";

import {
  useEffect,
  useState,
} from "react";

import type {
  SubmitEvent,
} from "react";

import {
  LoaderCircle,
  Save,
} from "lucide-react";

// Data formulir kategori.
export interface KategoriFormInput {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
}

// Properti formulir kategori.
interface FormulirKategoriProps {
  readonly initialData?: Partial<KategoriFormInput>;
  readonly isSubmitting?: boolean;
  readonly onSubmit: (
    data: KategoriFormInput,
  ) => Promise<void> | void;
  readonly onCancel?: () => void;
}

// Nilai awal form kategori.
const FORM_AWAL: KategoriFormInput = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  isActive: true,
};

// Membuat slug kategori tanpa regular expression.
function buatSlug(nilai: string): string {
  const karakterNormal = nilai
    .normalize("NFKD")
    .toLowerCase()
    .trim();

  let slug = "";
  let perluPemisah = false;

  for (const karakter of karakterNormal) {
    const kodeKarakter = karakter.codePointAt(0);

    const isAlphanumeric =
      kodeKarakter !== undefined &&
      (
        (kodeKarakter >= 48 && kodeKarakter <= 57) ||
        (kodeKarakter >= 97 && kodeKarakter <= 122)
      );

    if (isAlphanumeric) {
      if (perluPemisah && slug.length > 0) {
        slug += "-";
      }

      slug += karakter;
      perluPemisah = false;
      continue;
    }

    if (slug.length > 0) {
      perluPemisah = true;
    }
  }

  return slug;
}

// Formulir kategori.
export function FormulirKategori({
  initialData,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: FormulirKategoriProps) {
  const [form, setForm] =
    useState<KategoriFormInput>({
      ...FORM_AWAL,
      ...initialData,
    });

  // Memuat data ketika mode edit berubah.
  useEffect(() => {
    setForm({
      ...FORM_AWAL,
      ...initialData,
    });
  }, [initialData]);

  // Mengubah nilai field formulir.
  function ubahField<K extends keyof KategoriFormInput>(
    field: K,
    value: KategoriFormInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Mengirim data formulir.
  async function simpan(
    event: SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    await onSubmit({
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    });
  }

  return (
    <form
      onSubmit={(event) => {
        void simpan(event);
      }}
      className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <div>
        <h2 className="text-base font-extrabold text-neutral-950">
          {initialData?.name
            ? "Ubah kategori"
            : "Tambah kategori"}
        </h2>

        <p className="mt-1 text-xs text-neutral-500">
          Kelola kategori produk katalog.
        </p>
      </div>

      <label className="block space-y-2">
        <span className="text-xs font-semibold text-neutral-700">
          Nama kategori
        </span>

        <input
          value={form.name}
          onChange={(event) => {
            const name = event.target.value;

            setForm((current) => ({
              ...current,
              name,
              slug: initialData?.slug
                ? current.slug
                : buatSlug(name),
            }));
          }}
          required
          maxLength={120}
          disabled={isSubmitting}
          placeholder="Contoh: Kamera Mirrorless"
          className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-xs font-semibold text-neutral-700">
          Slug
        </span>

        <input
          value={form.slug}
          onChange={(event) => {
            ubahField("slug", event.target.value);
          }}
          required
          maxLength={160}
          disabled={isSubmitting}
          placeholder="kamera-mirrorless"
          className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-xs font-semibold text-neutral-700">
          Deskripsi
        </span>

        <textarea
          value={form.description}
          onChange={(event) => {
            ubahField("description", event.target.value);
          }}
          rows={3}
          disabled={isSubmitting}
          placeholder="Deskripsi kategori..."
          className="w-full resize-y rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-yellow-400"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-xs font-semibold text-neutral-700">
          URL gambar kategori
        </span>

        <input
          type="url"
          value={form.imageUrl}
          onChange={(event) => {
            ubahField("imageUrl", event.target.value);
          }}
          maxLength={2048}
          disabled={isSubmitting}
          placeholder="https://..."
          className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
        />
      </label>

      <label className="flex items-center gap-3 text-xs font-semibold text-neutral-700">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(event) => {
            ubahField("isActive", event.target.checked);
          }}
          disabled={isSubmitting}
          className="size-4 accent-yellow-500"
        />

        <span>
          Aktifkan kategori
        </span>
      </label>

      <div className="flex justify-end gap-2 border-t border-neutral-100 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="h-10 rounded-xl border border-neutral-200 px-4 text-xs font-bold text-neutral-600 hover:bg-neutral-100"
          >
            Batal
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 hover:bg-yellow-300 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="size-4" />
              Simpan kategori
            </>
          )}
        </button>
      </div>
    </form>
  );
}

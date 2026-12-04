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

import {
  UnggahGambarProduk,
} from "./unggah-gambar-produk";

// Kategori untuk pilihan formulir produk.
export interface PilihanKategoriProduk {
  id: string;
  name: string;
}

// Nilai formulir produk.
export interface ProdukFormInput {
  name: string;
  sku: string;
  slug: string;
  brand: string;
  categoryId: string;
  description: string;
  price: string;
  stock: string;
  imageUrl: string;
  isFeatured: boolean;
  isActive: boolean;
}

// Properti formulir produk.
interface FormulirProdukProps {
  readonly categories: readonly PilihanKategoriProduk[];
  readonly initialData?: Partial<ProdukFormInput>;
  readonly isSubmitting?: boolean;
  readonly submitLabel?: string;
  readonly onSubmit: (
    data: ProdukFormInput,
    files: File[],
  ) => Promise<void> | void;
}

// Nilai awal formulir produk.
const FORM_AWAL: ProdukFormInput = {
  name: "",
  sku: "",
  slug: "",
  brand: "",
  categoryId: "",
  description: "",
  price: "",
  stock: "0",
  imageUrl: "",
  isFeatured: false,
  isActive: true,
};

// Membuat slug berdasarkan nama produk.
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

// Formulir pembuatan dan perubahan produk.
export function FormulirProduk({
  categories,
  initialData,
  isSubmitting = false,
  submitLabel = "Simpan produk",
  onSubmit,
}: FormulirProdukProps) {
  const [form, setForm] =
    useState<ProdukFormInput>({
      ...FORM_AWAL,
      ...initialData,
    });

  const [files, setFiles] = useState<File[]>([]);

  // Menyelaraskan formulir jika produk yang diedit berubah.
  useEffect(() => {
    setForm({
      ...FORM_AWAL,
      ...initialData,
    });

    setFiles([]);
  }, [initialData]);

  // Memperbarui satu field formulir.
  function ubahField<K extends keyof ProdukFormInput>(
    field: K,
    value: ProdukFormInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Mengirim data produk kepada parent.
  async function simpan(
    event: SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!form.categoryId) {
      return;
    }

    await onSubmit(form, files);
  }

  return (
    <form
      onSubmit={(event) => {
        void simpan(event);
      }}
      className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <div>
        <h2 className="text-lg font-extrabold text-neutral-950">
          Informasi produk
        </h2>

        <p className="mt-1 text-xs text-neutral-500">
          Lengkapi informasi utama produk katalog Zugocam.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            Nama produk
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
            maxLength={191}
            disabled={isSubmitting}
            placeholder="Contoh: Kamera Mirrorless ..."
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            SKU
          </span>

          <input
            value={form.sku}
            onChange={(event) => {
              ubahField("sku", event.target.value);
            }}
            required
            maxLength={80}
            disabled={isSubmitting}
            placeholder="ZGO-CAM-001"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Slug
          </span>

          <input
            value={form.slug}
            onChange={(event) => {
              ubahField("slug", event.target.value);
            }}
            required
            maxLength={191}
            disabled={isSubmitting}
            placeholder="kamera-mirrorless"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Merek
          </span>

          <input
            value={form.brand}
            onChange={(event) => {
              ubahField("brand", event.target.value);
            }}
            maxLength={120}
            disabled={isSubmitting}
            placeholder="Canon, Sony, Nikon..."
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Kategori
          </span>

          <select
            value={form.categoryId}
            onChange={(event) => {
              ubahField("categoryId", event.target.value);
            }}
            required
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-yellow-400"
          >
            <option value="">
              Pilih kategori
            </option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Harga jual
          </span>

          <input
            type="number"
            value={form.price}
            onChange={(event) => {
              ubahField("price", event.target.value);
            }}
            min="1"
            step="1"
            required
            disabled={isSubmitting}
            placeholder="1500000"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            Stok awal
          </span>

          <input
            type="number"
            value={form.stock}
            onChange={(event) => {
              ubahField("stock", event.target.value);
            }}
            min="0"
            step="1"
            required
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            Deskripsi produk
          </span>

          <textarea
            value={form.description}
            onChange={(event) => {
              ubahField("description", event.target.value);
            }}
            rows={5}
            disabled={isSubmitting}
            placeholder="Jelaskan karakteristik dan keunggulan produk..."
            className="w-full resize-y rounded-xl border border-neutral-200 px-3 py-3 text-sm leading-6 outline-none focus:border-yellow-400"
          />
        </label>

        <label className="space-y-2 sm:col-span-2">
          <span className="text-xs font-semibold text-neutral-700">
            URL gambar utama (opsional)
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
      </div>

      <UnggahGambarProduk
        files={files}
        onChange={setFiles}
        maxFiles={5}
        disabled={isSubmitting}
      />

      <div className="space-y-3 border-t border-neutral-100 pt-5">
        <label className="flex items-center gap-3 text-xs font-semibold text-neutral-700">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(event) => {
              ubahField("isFeatured", event.target.checked);
            }}
            disabled={isSubmitting}
            className="size-4 accent-yellow-500"
          />

          <span>
            Tampilkan sebagai produk unggulan
          </span>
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
            Aktifkan produk
          </span>
        </label>
      </div>

      <div className="flex justify-end border-t border-neutral-100 pt-5">
        <button
          type="submit"
          disabled={
            isSubmitting ||
            categories.length === 0
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Save className="size-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}

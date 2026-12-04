"use client";

import {
  useEffect,
  useMemo,
} from "react";

import Image from "next/image";

import {
  ImagePlus,
  Trash2,
  UploadCloud,
} from "lucide-react";

// Properti komponen unggah gambar.
interface UnggahGambarProdukProps {
  readonly files: readonly File[];
  readonly onChange: (files: File[]) => void;
  readonly maxFiles?: number;
  readonly disabled?: boolean;
}

// Membuat identitas file untuk menghindari duplikasi.
function buatIdentitasFile(file: File): string {
  return [
    file.name,
    file.size,
    file.lastModified,
  ].join("-");
}

// Komponen unggah gambar produk.
export function UnggahGambarProduk({
  files,
  onChange,
  maxFiles = 5,
  disabled = false,
}: UnggahGambarProdukProps) {
  const previews = useMemo(
    () =>
      files.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [files],
  );

  // Membersihkan object URL ketika preview tidak lagi digunakan.
  useEffect(() => {
    return () => {
      for (const preview of previews) {
        URL.revokeObjectURL(preview.url);
      }
    };
  }, [previews]);

  // Menambahkan file gambar yang valid.
  function pilihGambar(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const daftarFile = Array.from(
      event.target.files ?? [],
    );

    const gambarValid = daftarFile.filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 5 * 1024 * 1024,
    );

    const fileUnik = new Map(
      files.map((file) => [
        buatIdentitasFile(file),
        file,
      ]),
    );

    for (const file of gambarValid) {
      fileUnik.set(
        buatIdentitasFile(file),
        file,
      );
    }

    onChange(
      [...fileUnik.values()].slice(0, maxFiles),
    );

    // Memungkinkan file yang sama dipilih kembali.
    event.target.value = "";
  }

  // Menghapus satu gambar yang dipilih.
  function hapusGambar(file: File) {
    const identitas = buatIdentitasFile(file);

    onChange(
      files.filter(
        (item) =>
          buatIdentitasFile(item) !== identitas,
      ),
    );
  }

  const dapatMenambahkan =
    files.length < maxFiles && !disabled;

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-xs font-bold text-neutral-800">
          Gambar produk
        </h3>

        <p className="mt-1 text-[10px] leading-5 text-neutral-400">
          Format gambar yang didukung browser, maksimal
          5 MB per gambar dan {maxFiles} gambar.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {previews.map((preview) => (
          <div
            key={buatIdentitasFile(preview.file)}
            className="relative aspect-square overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
          >
            <Image
              src={preview.url}
              alt={preview.file.name}
              fill
              unoptimized
              sizes="160px"
              className="object-contain p-2"
            />

            <button
              type="button"
              disabled={disabled}
              onClick={() => hapusGambar(preview.file)}
              aria-label={`Hapus ${preview.file.name}`}
              className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg bg-white/95 text-red-600 shadow-sm hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}

        {dapatMenambahkan && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 text-neutral-500 transition hover:border-yellow-400 hover:bg-yellow-50">
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={disabled}
              onChange={pilihGambar}
              className="sr-only"
            />

            <div className="flex size-10 items-center justify-center rounded-xl bg-white text-yellow-800 shadow-sm">
              <ImagePlus className="size-5" />
            </div>

            <span className="mt-3 text-[10px] font-bold">
              Tambah gambar
            </span>
          </label>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-neutral-50 p-3">
        <UploadCloud className="size-4 shrink-0 text-neutral-400" />

        <p className="text-[10px] leading-5 text-neutral-500">
          Gambar masih berada di browser sampai formulir
          disimpan dan backend menerima proses upload.
        </p>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";

import { ImagePlus, X } from "lucide-react";

import { TombolUnggahGambar } from "@/components/admin/tombol-unggah-gambar";
import type {
  ArtikelAdmin,
  ArtikelAdminInput,
  StatusArtikel,
} from "@/features/artikel/artikel.types";

const KATEGORI_ARTIKEL = [
  "SHOOT GUIDES",
  "GEAR REVIEW",
  "STORE NEWS",
  "TIPS & CARE",
] as const;

interface ModalArtikelAdminProps {
  readonly open: boolean;
  readonly artikelEdit: ArtikelAdmin | null;
  readonly isPending?: boolean;
  readonly onClose: () => void;
  readonly onSubmit: (payload: ArtikelAdminInput) => Promise<void>;
}

interface FormState {
  title: string;
  slug: string;
  category: string;
  status: StatusArtikel;
  author: string;
  publishedAt: string;
  thumbnailUrl: string;
  excerpt: string;
  content: string;
}

function slugifyJudul(text: string): string {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function createInitialForm(artikel: ArtikelAdmin | null): FormState {
  if (artikel) {
    return {
      title: artikel.title,
      slug: artikel.slug,
      category: artikel.category || KATEGORI_ARTIKEL[0],
      status: artikel.status,
      author: artikel.author || "Tim Editorial ZUGOCAM",
      publishedAt: artikel.publishedAt
        ? artikel.publishedAt.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      thumbnailUrl: artikel.thumbnailUrl || artikel.coverImageUrl || "",
      excerpt: artikel.excerpt || "",
      content: artikel.content,
    };
  }

  return {
    title: "",
    slug: "",
    category: KATEGORI_ARTIKEL[0],
    status: "PUBLISHED",
    author: "Tim Editorial ZUGOCAM",
    publishedAt: new Date().toISOString().slice(0, 10),
    thumbnailUrl: "",
    excerpt: "",
    content: "",
  };
}

/**
 * Modal form tambah dan edit artikel admin yang terhubung ke API backend.
 */
export function ModalArtikelAdmin({
  open,
  artikelEdit,
  isPending = false,
  onClose,
  onSubmit,
}: ModalArtikelAdminProps) {
  const [form, setForm] = useState<FormState>(() =>
    createInitialForm(artikelEdit),
  );

  useEffect(() => {
    if (open) {
      setForm(createInitialForm(artikelEdit));
    }
  }, [open, artikelEdit]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isPending, onClose]);

  if (!open) {
    return null;
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim() || !form.content.trim() || isPending) {
      return;
    }

    const slugBersih = form.slug.trim() || slugifyJudul(form.title);

    await onSubmit({
      title: form.title.trim(),
      ...(slugBersih ? { slug: slugBersih } : {}),
      category: form.category.trim() || null,
      status: form.status,
      author: form.author.trim() || null,
      publishedAt: form.publishedAt.trim() || null,
      thumbnailUrl: form.thumbnailUrl.trim() || null,
      excerpt: form.excerpt.trim() || null,
      content: form.content.trim(),
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-artikel-judul"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => {
        if (!isPending) onClose();
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
          <h2
            id="modal-artikel-judul"
            className="text-sm font-black text-[#171717]"
          >
            {artikelEdit ? "Edit Artikel" : "Tulis Artikel Baru"}
          </h2>

          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            aria-label="Tutup form artikel"
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-[#171717] disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 p-5 text-xs">
          <div>
            <label
              htmlFor="artikel-title"
              className="mb-1 block font-bold text-[#171717]"
            >
              Judul Artikel *
            </label>
            <input
              id="artikel-title"
              type="text"
              required
              maxLength={191}
              value={form.title}
              onChange={(event) => {
                const title = event.target.value;
                setForm((prev) => ({
                  ...prev,
                  title,
                  slug: artikelEdit ? prev.slug : slugifyJudul(title),
                }));
              }}
              placeholder="Contoh: Panduan Memilih Lensa Portrait untuk Mirrorless"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-[#171717] focus:border-[#FFD400] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="artikel-slug"
                className="mb-1 block font-bold text-[#171717]"
              >
                Slug URL
              </label>
              <input
                id="artikel-slug"
                type="text"
                maxLength={191}
                value={form.slug}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, slug: event.target.value }))
                }
                placeholder="otomatis-dari-judul"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 font-mono text-[11px] text-[#171717] focus:border-[#FFD400] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="artikel-category"
                className="mb-1 block font-bold text-[#171717]"
              >
                Kategori
              </label>
              <select
                id="artikel-category"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, category: event.target.value }))
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-semibold text-[#171717] focus:border-[#FFD400] focus:outline-none"
              >
                {KATEGORI_ARTIKEL.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="artikel-status"
                className="mb-1 block font-bold text-[#171717]"
              >
                Status Tayang
              </label>
              <select
                id="artikel-status"
                value={form.status}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    status: event.target.value as StatusArtikel,
                  }))
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-semibold text-[#171717] focus:border-[#FFD400] focus:outline-none"
              >
                <option value="PUBLISHED">Dipublikasikan</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="artikel-date"
                className="mb-1 block font-bold text-[#171717]"
              >
                Tanggal Terbit
              </label>
              <input
                id="artikel-date"
                type="date"
                value={form.publishedAt}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    publishedAt: event.target.value,
                  }))
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-[#171717] focus:border-[#FFD400] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="artikel-author"
                className="mb-1 block font-bold text-[#171717]"
              >
                Penulis
              </label>
              <input
                id="artikel-author"
                type="text"
                maxLength={100}
                value={form.author}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, author: event.target.value }))
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-[#171717] focus:border-[#FFD400] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 block font-bold text-[#171717]">
              Gambar Cover (Opsional)
            </p>

            {form.thumbnailUrl.trim() ? (
              <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 sm:flex-row sm:items-center">
                <img
                  src={form.thumbnailUrl.trim()}
                  alt="Preview cover artikel"
                  className="h-20 w-28 shrink-0 rounded-lg border border-gray-200 bg-white object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#171717]">
                    Gambar cover terpasang
                  </p>
                  <p className="mt-0.5 truncate text-xs text-gray-500">
                    {form.thumbnailUrl.trim()}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <TombolUnggahGambar
                      label="Ganti Cover"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      allowedMimeTypes={["image/jpeg", "image/png"]}
                      formatLabel="JPEG, JPG, atau PNG"
                      onUploaded={(urls) => {
                        const uploadedUrl = urls[0];
                        if (uploadedUrl) {
                          setForm((prev) => ({
                            ...prev,
                            thumbnailUrl: uploadedUrl,
                          }));
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          thumbnailUrl: "",
                        }))
                      }
                      className="inline-flex h-10 items-center gap-1 rounded-xl border border-red-200 bg-white px-3 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-5 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#9A7D00]">
                  <ImagePlus className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#171717]">
                    Unggah gambar cover artikel
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Format JPEG, JPG, atau PNG · Maks. 5 MB
                  </p>
                </div>
                <TombolUnggahGambar
                  label="Upload Cover"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  allowedMimeTypes={["image/jpeg", "image/png"]}
                  formatLabel="JPEG, JPG, atau PNG"
                  onUploaded={(urls) => {
                    const uploadedUrl = urls[0];
                    if (uploadedUrl) {
                      setForm((prev) => ({
                        ...prev,
                        thumbnailUrl: uploadedUrl,
                      }));
                    }
                  }}
                />
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="artikel-excerpt"
              className="mb-1 block font-bold text-[#171717]"
            >
              Ringkasan Singkat (Excerpt)
            </label>
            <textarea
              id="artikel-excerpt"
              rows={2}
              maxLength={500}
              value={form.excerpt}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, excerpt: event.target.value }))
              }
              placeholder="Ringkasan 1-2 kalimat yang muncul di halaman daftar /artikel..."
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-[#171717] focus:border-[#FFD400] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="artikel-content"
              className="mb-1 block font-bold text-[#171717]"
            >
              Isi Artikel Lengkap *
            </label>
            <textarea
              id="artikel-content"
              rows={6}
              required
              value={form.content}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, content: event.target.value }))
              }
              placeholder="Pisahkan paragraf dengan baris kosong (Enter 2x)..."
              className="w-full rounded-xl border border-gray-200 px-3 py-2 leading-relaxed text-[#171717] focus:border-[#FFD400] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isPending}
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2 font-bold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#FFD400] px-5 py-2 font-extrabold text-[#171717] transition-colors hover:bg-[#E9BD00] disabled:opacity-60"
            >
              {isPending
                ? "Menyimpan..."
                : artikelEdit
                  ? "Simpan Perubahan"
                  : form.status === "PUBLISHED"
                    ? "Publikasikan Artikel"
                    : "Simpan Draft"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

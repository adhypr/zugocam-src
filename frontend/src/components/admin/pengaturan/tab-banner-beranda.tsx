"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { HeroSlider } from "@/components/beranda/hero-slider";
import { TombolUnggahGambar } from "@/components/admin/tombol-unggah-gambar";
import {
  DEFAULT_HERO_SLIDES,
  type SlideHero,
} from "@/features/pengaturan/banner-beranda";
import { useSimpanPengaturanToko } from "@/features/pengaturan/pengaturan.hooks";

const fields = [
  ["eyebrow", "Teks kecil di atas judul", 100],
  ["judul", "Judul utama", 180],
  ["deskripsi", "Deskripsi", 600],
  ["labelCta", "Label tombol utama", 60],
  ["hrefCta", "Tautan tombol (halaman internal toko)", 500],
  ["labelEza", "Label tombol Eza (kosongkan untuk menyembunyikan)", 60],
  ["labelBadge", "Badge", 60],
  ["judulShowcase", "Judul gambar kanan", 120],
  ["subShowcase", "Keterangan gambar kanan", 200],
] as const;

export function TabBannerBeranda({
  initialSlides,
}: {
  readonly initialSlides: readonly SlideHero[] | null | undefined;
}) {
  const [slides, setSlides] = useState<SlideHero[]>(() =>
    (initialSlides ?? DEFAULT_HERO_SLIDES).map((slide) => ({ ...slide })),
  );
  const [selected, setSelected] = useState(0);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const mutation = useSimpanPengaturanToko();
  const slide = slides[selected];

  function update(changes: Partial<SlideHero>) {
    setSlides((current) =>
      current.map((item, index) =>
        index === selected ? { ...item, ...changes } : item,
      ),
    );
    setError("");
  }
  function move(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    [next[index], next[target]] = [next[target]!, next[index]!];
    setSlides(next);
    setSelected(target);
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (uploading || mutation.isPending) return;
    const invalid = slides.findIndex(
      (item) =>
        !item.judul.trim() ||
        !item.labelCta.trim() ||
        !/^\/(?!\/)/.test(item.hrefCta) ||
        /[\\\s\p{Cc}]/u.test(item.hrefCta),
    );
    if (invalid >= 0) {
      setSelected(invalid);
      setError(
        `Periksa slide ${invalid + 1}: judul dan label tombol wajib diisi; tautan harus halaman internal seperti /produk.`,
      );
      return;
    }
    try {
      await mutation.mutateAsync({ heroSlides: slides });
      setError("");
    } catch {
      /* Pesan API ditampilkan oleh mutation hook. */
    }
  }

  return (
    <form onSubmit={(event) => void save(event)} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#171717] bg-white p-4">
        <div>
          <h2 className="font-black">Banner Beranda</h2>
          <p className="mt-1 text-xs text-neutral-600">
            Kelola maksimal 10 slide. Urutan dari atas ke bawah menjadi urutan
            tayang. Semua slide nonaktif atau daftar kosong menyembunyikan
            banner.
          </p>
        </div>
        <button
          type="button"
          disabled={slides.length >= 10 || mutation.isPending || uploading}
          onClick={() => {
            const next: SlideHero = {
              ...DEFAULT_HERO_SLIDES[0]!,
              id: crypto.randomUUID(),
              judul: "Banner Baru",
              isActive: false,
            };
            setSlides((current) => [...current, next]);
            setSelected(slides.length);
          }}
          className="inline-flex items-center gap-2 border border-black px-3 py-2 text-xs font-bold disabled:opacity-50"
        >
          <Plus size={16} /> Tambah Slide
        </button>
      </div>
      {error && (
        <p
          role="alert"
          className="border border-red-300 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      <fieldset
        disabled={mutation.isPending || uploading}
        className="grid min-w-0 gap-5 disabled:opacity-60 lg:grid-cols-[260px_minmax(0,1fr)]"
      >
        <div className="space-y-2">
          {slides.map((item, index) => (
            <div
              key={item.id}
              className={`border border-black p-3 ${index === selected ? "bg-yellow-100" : "bg-white"}`}
            >
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={index === selected}
                className="w-full text-left text-xs font-bold"
              >
                {index + 1}. {item.judul || "Tanpa judul"}
                <span className="mt-1 block text-[10px] font-normal">
                  {item.isActive ? "Aktif" : "Nonaktif"}
                </span>
              </button>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={index === 0}
                  aria-label={`Naikkan slide ${index + 1}`}
                  onClick={() => move(index, -1)}
                  className="border p-2 disabled:opacity-30"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  disabled={index === slides.length - 1}
                  aria-label={`Turunkan slide ${index + 1}`}
                  onClick={() => move(index, 1)}
                  className="border p-2 disabled:opacity-30"
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  aria-label={`Hapus slide ${index + 1}`}
                  onClick={() => {
                    if (
                      !window.confirm(
                        "Hapus slide ini dari daftar? Perubahan berlaku setelah disimpan.",
                      )
                    )
                      return;
                    setSlides((current) =>
                      current.filter((_, i) => i !== index),
                    );
                    setSelected(0);
                  }}
                  className="border p-2 text-red-600"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
          {slides.length === 0 && (
            <p className="border border-dashed p-4 text-sm">
              Belum ada slide. Tambah slide untuk menampilkan banner.
            </p>
          )}
        </div>
        {slide && (
          <div className="min-w-0 space-y-4 border border-black bg-white p-4">
            <label className="flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                checked={slide.isActive}
                onChange={(event) => update({ isActive: event.target.checked })}
              />{" "}
              Tampilkan slide ini
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(([key, label, maxLength]) => (
                <label
                  key={key}
                  className={`space-y-1 text-xs font-bold ${key === "deskripsi" ? "sm:col-span-2" : ""}`}
                >
                  <span>{label}</span>
                  {key === "deskripsi" ? (
                    <textarea
                      rows={3}
                      maxLength={maxLength}
                      value={slide[key]}
                      onChange={(event) =>
                        update({ [key]: event.target.value })
                      }
                      className="w-full border border-neutral-300 p-2 font-normal"
                    />
                  ) : (
                    <input
                      maxLength={maxLength}
                      value={slide[key]}
                      onChange={(event) =>
                        update({ [key]: event.target.value })
                      }
                      className="w-full border border-neutral-300 p-2 font-normal"
                    />
                  )}
                </label>
              ))}
            </div>
            {(["backgroundImageUrl", "imageUrl"] as const).map((key) => (
              <div key={key} className="space-y-2 border-t pt-3">
                <p className="text-xs font-bold">
                  {key === "backgroundImageUrl"
                    ? "Gambar latar (disarankan lanskap 1920 × 720)"
                    : "Gambar produk/ilustrasi kanan (disarankan PNG transparan)"}
                </p>
                <TombolUnggahGambar
                  disabled={mutation.isPending || uploading}
                  label="Unggah Gambar"
                  onUploadingChange={setUploading}
                  onUploaded={(urls) => {
                    if (urls[0])
                      setSlides((current) =>
                        current.map((item) =>
                          item.id === slide.id
                            ? { ...item, [key]: urls[0]! }
                            : item,
                        ),
                      );
                  }}
                />
                {slide[key] && (
                  <div className="flex items-center gap-3">
                    <Image
                      src={slide[key]}
                      alt="Pratinjau gambar pilihan"
                      width={160}
                      height={90}
                      unoptimized
                      className="h-24 w-40 border bg-neutral-100 object-contain"
                    />
                    <button
                      type="button"
                      className="text-xs text-red-700 underline"
                      onClick={() => update({ [key]: null })}
                    >
                      Hapus gambar
                    </button>
                  </div>
                )}
              </div>
            ))}
            <label className="block space-y-1 text-xs font-bold">
              Ilustrasi cadangan bila gambar kanan kosong
              <select
                value={slide.icon}
                onChange={(event) =>
                  update({ icon: event.target.value as SlideHero["icon"] })
                }
                className="block w-full border p-2"
              >
                <option value="camera">Kamera</option>
                <option value="lens">Lensa</option>
                <option value="drone">Drone</option>
              </select>
            </label>
            <label className="block text-xs font-bold">
              Kegelapan latar: {Math.round(slide.overlayOpacity * 100)}%
              <input
                type="range"
                min="0.3"
                max="0.9"
                step="0.05"
                value={slide.overlayOpacity}
                onChange={(event) =>
                  update({ overlayOpacity: Number(event.target.value) })
                }
                className="mt-2 w-full"
              />
            </label>
            <p className="text-xs text-neutral-500">
              Unggah gambar sampai selesai, lalu simpan perubahan di bawah.
            </p>
          </div>
        )}
      </fieldset>
      {slide && (
        <section className="min-w-0 overflow-hidden border bg-neutral-50 pb-4">
          <h3 className="p-4 text-sm font-black">
            Pratinjau slide terpilih {slide.isActive ? "" : "(belum aktif)"}
          </h3>
          <div inert>
            <HeroSlider slides={[{ ...slide, isActive: true }]} />
          </div>
        </section>
      )}
      <button
        type="submit"
        disabled={mutation.isPending || uploading}
        className="inline-flex items-center gap-2 border border-black bg-[#FFD400] px-5 py-3 text-sm font-black disabled:opacity-50"
      >
        <Save size={16} />
        {mutation.isPending
          ? "Menyimpan…"
          : uploading
            ? "Menunggu unggahan…"
            : "Simpan Banner Beranda"}
      </button>
    </form>
  );
}

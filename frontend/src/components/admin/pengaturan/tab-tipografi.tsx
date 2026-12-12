"use client";

import { useState, type FormEvent } from "react";
import { Monitor, RotateCcw, Save, Smartphone, Type } from "lucide-react";
import { useSimpanPengaturanToko } from "@/features/pengaturan/pengaturan.hooks";
import {
  FONT_SCALE_DEFAULT,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
  normalisasiSkalaFont,
} from "@/features/pengaturan/tipografi";
import { PratinjauTipografi } from "./pratinjau-tipografi";

export function TabTipografi({
  initialScale,
}: {
  readonly initialScale?: number | undefined;
}) {
  const [scale, setScale] = useState(() => normalisasiSkalaFont(initialScale));
  const [savedScale, setSavedScale] = useState(() =>
    normalisasiSkalaFont(initialScale),
  );
  const [mobile, setMobile] = useState(true);
  const mutation = useSimpanPengaturanToko();
  const dirty = scale !== savedScale;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mutation.isPending || !dirty) return;
    try {
      const response = await mutation.mutateAsync({ fontScale: scale });
      setSavedScale(normalisasiSkalaFont(response.data.fontScale));
    } catch {
      /* Hook menampilkan pesan kesalahan API. */
    }
  }

  return (
    <form onSubmit={(event) => void save(event)} className="space-y-5">
      <section className="space-y-5 border border-[#171717] bg-white p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <Type className="mt-0.5 shrink-0" size={24} />
          <div>
            <h2 className="text-base font-black">Ukuran Font Toko</h2>
            <p className="mt-1 text-sm text-gray-600">
              Atur ukuran standar untuk seluruh halaman toko, checkout, dan akun
              pembeli. Dashboard admin memakai ukuran terpisah.
            </p>
          </div>
        </div>
        <label
          htmlFor="store-font-scale"
          className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold"
        >
          Skala ukuran teks
          <output htmlFor="store-font-scale" className="text-xl font-black">
            {scale}%
          </output>
        </label>
        <input
          id="store-font-scale"
          type="range"
          min={FONT_SCALE_MIN}
          max={FONT_SCALE_MAX}
          step={FONT_SCALE_STEP}
          value={scale}
          disabled={mutation.isPending}
          onChange={(event) => setScale(Number(event.target.value))}
          aria-valuetext={`${scale}% dari ukuran normal`}
          className="block w-full accent-[#171717]"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>{FONT_SCALE_MIN}%</span>
          <span>Normal {FONT_SCALE_DEFAULT}%</span>
          <span>{FONT_SCALE_MAX}%</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p role="status" className="text-xs text-gray-600">
            {mutation.isPending
              ? "Menyimpan ukuran font…"
              : dirty
                ? "Ada perubahan yang belum disimpan."
                : `Ukuran tersimpan: ${savedScale}%.`}
          </p>
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => setScale(FONT_SCALE_DEFAULT)}
            className="inline-flex min-h-11 items-center gap-2 border border-gray-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
          >
            <RotateCcw size={16} /> Kembalikan ke Default
          </button>
        </div>
      </section>
      <section className="min-w-0 space-y-4 border border-[#171717] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-black">Pratinjau Ukuran Font</h3>
            <p className="mt-1 text-xs text-gray-500">
              Contoh teks, kartu produk, dan formulir pada layar{" "}
              {mobile ? "360" : "1280"} px. Pratinjau diperkecil agar muat di
              panel.
            </p>
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Ukuran layar pratinjau"
          >
            <button
              type="button"
              aria-pressed={mobile}
              onClick={() => setMobile(true)}
              className={`inline-flex min-h-11 items-center gap-2 border border-black px-3 py-2 text-xs font-bold ${mobile ? "bg-[#FFD400]" : "bg-white"}`}
            >
              <Smartphone size={16} /> Mobile
            </button>
            <button
              type="button"
              aria-pressed={!mobile}
              onClick={() => setMobile(false)}
              className={`inline-flex min-h-11 items-center gap-2 border border-black px-3 py-2 text-xs font-bold ${!mobile ? "bg-[#FFD400]" : "bg-white"}`}
            >
              <Monitor size={16} /> Desktop
            </button>
          </div>
        </div>
        <PratinjauTipografi scale={scale} mobile={mobile} />
      </section>
      <button
        type="submit"
        disabled={mutation.isPending || !dirty}
        className="inline-flex min-h-11 items-center gap-2 border border-[#171717] bg-[#FFD400] px-5 py-3 text-sm font-black disabled:opacity-50"
      >
        <Save size={16} />
        {mutation.isPending ? "Menyimpan…" : "Simpan Ukuran Font"}
      </button>
    </form>
  );
}

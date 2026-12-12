"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SkalaFont } from "@/components/layout/tipografi-toko";

const previewDocument =
  '<!doctype html><html lang="id"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Pratinjau ukuran font toko</title></head><body></body></html>';

/** Iframe memakai viewport sendiri agar breakpoint mobile dapat ditinjau di desktop. */
export function PratinjauTipografi({
  scale,
  mobile,
}: {
  readonly scale: number;
  readonly mobile: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(320);
  const [previewBody, setPreviewBody] = useState<HTMLElement | null>(null);
  const width = mobile ? 360 : 1280;
  const height = mobile ? 900 : 640;
  const ratio = Math.min(1, available / width);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setAvailable(Math.max(1, entry.contentRect.width));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="min-w-0">
      <div
        className="mx-auto overflow-hidden border border-gray-300 bg-white"
        style={{ width: width * ratio, height: height * ratio }}
      >
        <iframe
          title={`Pratinjau font ${mobile ? "mobile" : "desktop"}`}
          srcDoc={previewDocument}
          sandbox="allow-same-origin"
          tabIndex={-1}
          width={width}
          height={height}
          className="max-w-none origin-top-left border-0"
          style={{ transform: `scale(${ratio})` }}
          onLoad={(event) => {
            const doc = event.currentTarget.contentDocument;
            if (!doc) return;
            for (const node of document.querySelectorAll(
              'link[rel="stylesheet"], style',
            )) {
              doc.head.appendChild(node.cloneNode(true));
            }
            setPreviewBody(doc.body);
          }}
        />
      </div>
      {previewBody &&
        createPortal(
          <SkalaFont scale={scale}>
            <div inert className="bg-[#F7F8FA] text-[#171717]">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#171717] px-5 py-4 text-white">
                <strong className="text-xl">ZUGOCAM</strong>
                <span className="text-[11px]">
                  Kamera · Lensa · Perlengkapan kreator
                </span>
              </div>
              <div className="space-y-5 p-5 sm:p-8">
                <div className="border border-black bg-white p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest">
                    KOLEKSI TERBARU
                  </p>
                  <h1 className="mt-2 text-2xl font-black leading-tight sm:text-4xl">
                    Kamera untuk setiap cerita
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed">
                    Temukan kamera dan perlengkapan fotografi dengan informasi
                    yang nyaman dibaca, dari ponsel hingga desktop.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    "Kamera Mirrorless Pilihan Kreator",
                    "Lensa Zoom untuk Fotografi Perjalanan",
                  ].map((name, i) => (
                    <article
                      key={name}
                      className="min-w-0 border border-gray-300 bg-white p-4"
                    >
                      <p className="text-[11px] font-bold text-gray-500">
                        {i === 0 ? "KAMERA" : "LENSA"}
                      </p>
                      <h2 className="mt-2 text-base font-bold leading-6">
                        {name}
                      </h2>
                      <p className="mt-3 text-xl font-black">
                        {i === 0 ? "Rp 24.999.000" : "Rp 12.500.000"}
                      </p>
                      <p className="mt-2 text-xs text-green-700">
                        Tersedia · Garansi resmi
                      </p>
                      <button
                        type="button"
                        className="mt-4 min-h-11 w-full whitespace-normal bg-[#FFD400] px-3 py-3 text-xs font-black"
                      >
                        TAMBAH KE KERANJANG
                      </button>
                    </article>
                  ))}
                </div>
                <div className="grid gap-3 border border-gray-300 bg-white p-4 sm:grid-cols-2">
                  <label className="text-sm font-bold">
                    Nama penerima
                    <input
                      readOnly
                      value="Pelanggan ZUGOCAM"
                      className="mt-2 min-h-11 w-full border border-gray-300 p-2 text-sm font-normal"
                    />
                  </label>
                  <label className="text-sm font-bold">
                    Alamat pengiriman
                    <textarea
                      readOnly
                      rows={2}
                      value="Jalan Fotografi No. 12, Makassar"
                      className="mt-2 w-full border border-gray-300 p-2 text-sm font-normal"
                    />
                  </label>
                </div>
              </div>
            </div>
          </SkalaFont>,
          previewBody,
        )}
    </div>
  );
}

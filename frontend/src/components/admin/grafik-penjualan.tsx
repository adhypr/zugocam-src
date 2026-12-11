"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { useMemo } from "react";

import { TrendingUp } from "lucide-react";

import type { TitikPenjualan } from "@/features/dashboard/dashboard.types";

// Properti grafik penjualan.
interface GrafikPenjualanProps {
  readonly data: readonly TitikPenjualan[];
  readonly totalRevenue: string;
}

// Format angka uang singkat untuk sumbu grafik.
function formatAngkaSingkat(nilai: number): string {
  return new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(nilai);
}

// Format Rupiah untuk total.
function formatRupiah(nilai: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

// Grafik penjualan berbasis SVG.
// Tidak membutuhkan library grafik tambahan.
export function GrafikPenjualan({ data, totalRevenue }: GrafikPenjualanProps) {
  const grafik = useMemo(() => {
    const width = 720;
    const height = 260;

    const paddingLeft = 58;
    const paddingRight = 18;
    const paddingTop = 18;
    const paddingBottom = 42;

    const plotWidth = width - paddingLeft - paddingRight;

    const plotHeight = height - paddingTop - paddingBottom;

    const nilai = data.map((item) => item.revenue);

    const nilaiMaksimum = Math.max(...nilai, 1);

    const titik = data.map((item, index) => {
      const x =
        data.length <= 1
          ? paddingLeft + plotWidth / 2
          : paddingLeft + (index / (data.length - 1)) * plotWidth;

      const y =
        paddingTop + plotHeight - (item.revenue / nilaiMaksimum) * plotHeight;

      return {
        x,
        y,
        label: item.label,
        revenue: item.revenue,
      };
    });

    const path = titik
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
      .join(" ");

    const titikPertama = titik[0];
    const titikTerakhir = titik.at(-1);

    const area =
      titikPertama && titikTerakhir
        ? `${path} L ${titikTerakhir.x} ${paddingTop + plotHeight} L ${titikPertama.x} ${paddingTop + plotHeight} Z`
        : "";

    return {
      width,
      height,
      paddingLeft,
      paddingTop,
      plotWidth,
      plotHeight,
      path,
      area,
      titik,
      nilaiMaksimum,
    };
  }, [data]);

  const revenue = Number(totalRevenue);

  return (
    <section className="rounded-none border border-[#171717] bg-white p-5 shadow-[4px_4px_0px_0px_#171717] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] text-[#171717]">
              <TrendingUp className="size-4" />
            </span>

            <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
              Grafik Pendapatan
            </h2>
          </div>

          <p className="mt-2 text-[11px] text-[#737373]">
            {data.length} titik data pada periode terpilih
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
            Total Pendapatan
          </p>
          <p className="mt-0.5 text-xl font-black tracking-tight tabular-nums text-[#171717]">
            {formatRupiah(Number.isFinite(revenue) ? revenue : 0)}
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3 text-sm text-neutral-400">
          <IkonZugocam nama="bank" ukuran={96} />
          <p>Belum ada data penjualan.</p>
        </div>
      ) : (
        <div className="mt-6 w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${grafik.width} ${grafik.height}`}
            role="img"
            aria-label="Grafik pendapatan penjualan berdasarkan periode"
            className="h-auto w-full overflow-visible"
          >
            {/* Garis bantu horizontal. */}
            {Array.from({ length: 4 }, (_, index) => {
              const y = grafik.paddingTop + (grafik.plotHeight / 3) * index;

              const nilaiSumbu = grafik.nilaiMaksimum * (1 - index / 3);

              return (
                <g key={index}>
                  <line
                    x1={grafik.paddingLeft}
                    y1={y}
                    x2={grafik.paddingLeft + grafik.plotWidth}
                    y2={y}
                    stroke="#E5E5E5"
                    strokeDasharray="4 5"
                  />

                  <text
                    x={grafik.paddingLeft - 9}
                    y={y + 4}
                    textAnchor="end"
                    fill="#A3A3A3"
                    fontSize="11"
                  >
                    {formatAngkaSingkat(nilaiSumbu)}
                  </text>
                </g>
              );
            })}

            {/* Area di bawah garis. */}
            {grafik.area && (
              <path d={grafik.area} fill="#FDE68A" opacity="0.45" />
            )}

            {/* Garis penjualan. */}
            {grafik.path && (
              <path
                d={grafik.path}
                fill="none"
                stroke="#CA8A04"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Titik penjualan. */}
            {grafik.titik.map((point, index) => (
              <g key={`${point.label}-${index}`}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="3.5"
                  fill="#CA8A04"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />

                {(index === 0 ||
                  index === grafik.titik.length - 1 ||
                  index % Math.max(1, Math.ceil(grafik.titik.length / 6)) ===
                    0) && (
                  <text
                    x={point.x}
                    y={grafik.paddingTop + grafik.plotHeight + 24}
                    textAnchor="middle"
                    fill="#A3A3A3"
                    fontSize="10"
                  >
                    {point.label}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 text-[10px] text-neutral-400">
        <span className="size-2 rounded-full bg-yellow-600" />

        <span>Pendapatan dari pesanan yang sudah dibayar atau diproses</span>
      </div>
    </section>
  );
}

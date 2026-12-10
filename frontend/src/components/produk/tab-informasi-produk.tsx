"use client";
import { T } from "@/i18n/text";

import Link from "next/link";
import { useState } from "react";
import { Info, Star, Truck } from "lucide-react";

import { AsistenSpesifikasiEza } from "@/components/ai-chat/asisten-spesifikasi-eza";
import { formatRupiah } from "@/lib/format-rupiah";

type TabAktif = "deskripsi" | "pengiriman" | "review" | "tanya";

interface TabInformasiProdukProps {
  readonly productName: string;
  readonly productSlug: string;
  readonly description: string | null;
  readonly specifications: Record<string, unknown> | null;
  readonly totalReviews: number;
  readonly averageRating: number;
  readonly onPilihTabReview?: () => void;
}

interface OpsiWilayahOngkir {
  readonly id: string;
  readonly label: string;
  readonly kurir: string;
  readonly estimasi: string;
  readonly ongkir: number;
}

const DAFTAR_WILAYAH_ONGKIR: readonly OpsiWilayahOngkir[] = [
  {
    id: "denpasar_badung",
    label: "Denpasar, Badung & Kuta (Area Lokal Bali)",
    kurir: "JNE Reguler / J&T / GoSend Instant",
    estimasi: "Same Day / 1 hari kerja",
    ongkir: 12_000,
  },
  {
    id: "bali_lainnya",
    label: "Bali Lainnya (Gianyar, Tabanan, Ubud, Singaraja)",
    kurir: "JNE Reguler / J&T Express / SiCepat",
    estimasi: "1 - 2 hari kerja",
    ongkir: 18_000,
  },
  {
    id: "jatim_nusra",
    label: "Jawa Timur, Mataram & Nusa Tenggara",
    kurir: "JNE Reguler / J&T Express / SiCepat",
    estimasi: "2 - 3 hari kerja",
    ongkir: 25_000,
  },
  {
    id: "jateng_jabar",
    label: "Jawa Tengah, Yogyakarta & Jawa Barat",
    kurir: "JNE Reguler / J&T Express / SiCepat",
    estimasi: "2 - 4 hari kerja",
    ongkir: 30_000,
  },
  {
    id: "jabodetabek",
    label: "DKI Jakarta & Jabodetabek",
    kurir: "JNE Reguler / J&T Express / SiCepat",
    estimasi: "2 - 4 hari kerja",
    ongkir: 32_000,
  },
  {
    id: "luar_jawa_bali",
    label: "Luar Jawa & Bali (Sumatra, Kalimantan, Sulawesi, Papua)",
    kurir: "JNE Kargo / J&T Express",
    estimasi: "3 - 6 hari kerja",
    ongkir: 48_000,
  },
];

const PETA_WILAYAH_ONGKIR = new Map(
  DAFTAR_WILAYAH_ONGKIR.map((wilayah) => [wilayah.id, wilayah]),
);

function ekstrakFiturUtama(
  specifications: Record<string, unknown> | null,
): string[] {
  if (specifications) {
    const entri = Object.entries(specifications)
      .slice(0, 5)
      .map(([kunci, nilai]) => {
        const label = kunci
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .replace(/[_-]+/g, " ")
          .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
        const nilaiTeks =
          typeof nilai === "string" ||
          typeof nilai === "number" ||
          typeof nilai === "boolean"
            ? String(nilai)
            : nilai === null || nilai === undefined
              ? "-"
              : JSON.stringify(nilai);
        return `${label}: ${nilaiTeks}`;
      });
    if (entri.length > 0) return entri;
  }

  return [
    "Produk kamera & perlengkapan fotografi 100% original dan bergaransi resmi.",
    "Quality control ketat sebelum dikirim dari gudang ZUGOCAM.",
    "Dikemas aman dengan perlindungan ekstra untuk perangkat optik & elektronik.",
    "Didukung layanan purna jual dan konsultasi teknis tim ZUGOCAM.",
  ];
}

export function TabInformasiProduk({
  productName,
  productSlug,
  description,
  specifications,
  totalReviews,
  averageRating,
  onPilihTabReview,
}: TabInformasiProdukProps) {
  const [tabAktif, setTabAktif] = useState<TabAktif>("deskripsi");
  const [wilayahDipilih, setWilayahDipilih] = useState<string>("");
  const [hasilOngkir, setHasilOngkir] = useState<OpsiWilayahOngkir | null>(
    null,
  );

  const fiturUtama = ekstrakFiturUtama(specifications);

  function handleCekOngkir() {
    if (!wilayahDipilih) {
      setHasilOngkir(null);
      return;
    }
    setHasilOngkir(PETA_WILAYAH_ONGKIR.get(wilayahDipilih) ?? null);
  }

  const daftarTab: Array<{ id: TabAktif; label: string }> = [
    { id: "deskripsi", label: "Deskripsi Produk" },
    { id: "pengiriman", label: "Informasi Pengiriman" },
    { id: "review", label: `Review (${totalReviews})` },
    { id: "tanya", label: "Tanya Jawab" },
  ];

  return (
    <div className="space-y-5">
      {/* Kartu Tab Informasi */}
      <div className="rounded-none border border-[#E5E7EB] bg-white">
        <div className="grid grid-cols-2 border-b border-[#E5E7EB] sm:grid-cols-4">
          {daftarTab.map((tab) => {
            const aktif = tabAktif === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTabAktif(tab.id)}
                className={`border-r border-[#E5E7EB] px-3 py-3 text-center text-xs transition last:border-r-0 ${
                  aktif
                    ? "bg-[#FFD400] font-black text-[#171717]"
                    : "bg-white font-semibold text-[#525252] hover:bg-[#F9FAFB] hover:text-[#171717]"
                }`}
              >
                <T>{tab.label}</T>
              </button>
            );
          })}
        </div>

        <div className="p-5 text-xs leading-relaxed text-[#404040]">
          {tabAktif === "deskripsi" && (
            <div className="space-y-4">
              <div>
                <h3 className="mb-2 text-xs font-black uppercase tracking-wide text-[#171717]">
                  <T>{"Tentang Produk"}</T>
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#404040]">
                  <T>
                    {description?.trim() ||
                      `${productName} tersedia resmi di ZUGOCAM dengan jaminan keaslian produk dan kualitas terbaik untuk kebutuhan fotografi maupun videografi Anda.`}
                  </T>
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-black uppercase tracking-wide text-[#171717]">
                  <T>{"Fitur Utama"}</T>
                </h3>
                <ul className="space-y-1.5">
                  {fiturUtama.map((fitur, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <span className="mt-1.5 size-1.5 shrink-0 bg-[#FFD400]" />
                      <span>{fitur}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tabAktif === "pengiriman" && (
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wide text-[#171717]">
                <T>{"Ketentuan Pengiriman ZUGOCAM"}</T>
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 bg-[#FFD400]" />
                  <span>
                    <T>
                      {
                        "Pesanan sebelum pukul 15.00 WITA diproses pada hari kerja yang sama melalui JNE, J&T Express, SiCepat, atau kurir instan."
                      }
                    </T>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 bg-[#FFD400]" />
                  <span>
                    <T>
                      {
                        "Setiap kamera dan lensa dikemas dengan bubble wrap berlapis serta dus tebal untuk menjaga keamanan optik."
                      }
                    </T>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 bg-[#FFD400]" />
                  <span>
                    <T>
                      {
                        "Perlindungan asuransi pengiriman tersedia saat proses checkout untuk ketenangan ekstra."
                      }
                    </T>
                  </span>
                </li>
              </ul>
            </div>
          )}

          {tabAktif === "review" && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-[#FFD400] px-3 py-2 text-base font-black text-[#171717]">
                  <Star className="size-4 fill-[#171717]" />
                  <span>
                    {totalReviews > 0 ? averageRating.toFixed(1) : "0.0"}
                  </span>
                </div>
                <div>
                  <p className="font-bold text-[#171717]">
                    <T>
                      {totalReviews > 0
                        ? `${totalReviews} Ulasan Pelanggan`
                        : "Belum Ada Ulasan"}
                    </T>
                  </p>
                  <p className="text-[#737373]">
                    <T>
                      {totalReviews > 0
                        ? "Lihat detail penilaian di bagian Review & Penilaian di bawah."
                        : "Belum ada ulasan terverifikasi untuk produk ini."}
                    </T>
                  </p>
                </div>
              </div>
              {onPilihTabReview && (
                <button
                  type="button"
                  onClick={onPilihTabReview}
                  className="rounded-none border border-[#171717] bg-white px-4 py-2 text-xs font-bold text-[#171717] transition hover:bg-[#171717] hover:text-white"
                >
                  <T>{"Lihat Bagian Review"}</T>
                </button>
              )}
            </div>
          )}

          {tabAktif === "tanya" && (
            <div className="space-y-3">
              <p className="text-sm text-[#404040]">
                <T>
                  {
                    "Masih ragu soal kompatibilitas mount, fitur teknis, atau ketersediaan stok "
                  }
                </T>
                <strong>{productName}</strong>
                <T>
                  {
                    "? Konsultasi langsung dengan Asisten AI ZUGOCAM (Eza) atau cek halaman FAQ."
                  }
                </T>
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <AsistenSpesifikasiEza
                  productSlug={productSlug}
                  productName={productName}
                />
                <Link
                  href="/faq"
                  className="rounded-none border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#171717] transition hover:border-[#171717]"
                >
                  <T>{"Buka Halaman FAQ"}</T>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Estimasi Pengiriman */}
      <div className="rounded-none border border-[#E5E7EB] bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Truck className="size-4 text-[#171717]" />
            <h3 className="text-xs font-black uppercase tracking-wide text-[#171717]">
              <T>{"Estimasi Pengiriman"}</T>
            </h3>
          </div>
          <span className="border border-[#E5E7EB] bg-[#F9FAFB] px-2 py-0.5 text-[10px] font-bold text-[#525252]">
            <T>{"Dikirim dari Denpasar, Bali"}</T>
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="pilih-wilayah-ongkir"
            className="shrink-0 text-xs font-semibold text-[#525252]"
          >
            <T>{"Kirim ke:"}</T>
          </label>
          <select
            id="pilih-wilayah-ongkir"
            value={wilayahDipilih}
            onChange={(event) => {
              setWilayahDipilih(event.target.value);
              setHasilOngkir(null);
            }}
            className="h-9 flex-1 rounded-none border border-[#D4D4D4] bg-white px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="">
              <T>{"Pilih Provinsi / Wilayah Tujuan"}</T>
            </option>
            {DAFTAR_WILAYAH_ONGKIR.map((wilayah) => (
              <option key={wilayah.id} value={wilayah.id}>
                <T>{wilayah.label}</T>
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCekOngkir}
            className="h-9 shrink-0 rounded-none bg-[#FFD400] px-4 text-xs font-black uppercase tracking-wide text-[#171717] transition hover:bg-[#E5BE00]"
          >
            <T>{"Cek Ongkir"}</T>
          </button>
        </div>

        {hasilOngkir ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-none border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-xs">
            <span className="font-semibold text-[#171717]">
              {hasilOngkir.kurir} (<T>{hasilOngkir.estimasi}</T>)
            </span>
            <span className="font-black text-[#171717]">
              <T>{"Estimasi "}</T>
              {formatRupiah(hasilOngkir.ongkir)}
            </span>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-2 rounded-none border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-[11px] text-[#737373]">
            <Info className="size-3.5 shrink-0" />
            <span>
              <T>
                {
                  "Pilih wilayah pengiriman untuk melihat pilihan kurir, estimasi biaya, dan perkiraan waktu tiba."
                }
              </T>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

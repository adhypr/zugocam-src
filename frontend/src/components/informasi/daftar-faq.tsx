"use client";

import { useMemo, useState } from "react";

import { ChevronDown, ChevronUp } from "lucide-react";

type FaqKategori =
  "UMUM" | "PEMESANAN" | "PEMBAYARAN" | "PENGIRIMAN" | "GARANSI";

interface FaqItem {
  id: string;
  category: FaqKategori;
  question: string;
  answer: string;
}

const daftarKategori: { value: FaqKategori; label: string }[] = [
  { value: "UMUM", label: "Umum & Keaslian" },
  { value: "PEMESANAN", label: "Pemesanan & Akun" },
  { value: "PEMBAYARAN", label: "Pembayaran" },
  { value: "PENGIRIMAN", label: "Pengiriman & Ongkir" },
  { value: "GARANSI", label: "Garansi & Retur" },
];

const labelKategoriMap = Object.fromEntries(
  daftarKategori.map((kategori) => [kategori.value, kategori.label]),
) as Record<FaqKategori, string>;

const FAQ: FaqItem[] = [
  {
    id: "produk-original",
    category: "UMUM",
    question: "Apakah semua produk original?",
    answer:
      "Ya. Semua produk kamera, lensa, drone, dan aksesoris di ZUGOCAM 100% original & bergaransi resmi — bebas barang rekondisi atau black market (BM). Kami hanya menjual barang asli dari distributor dan brand resmi.",
  },
  {
    id: "cara-memesan",
    category: "PEMESANAN",
    question: "Bagaimana cara memesan?",
    answer:
      "Pilih produk kamera atau lensa -> klik tombol keranjang atau lihat detail produk -> isi data pengiriman & pilih kurir -> pilih metode pembayaran -> selesai. Anda juga bisa pakai asisten Tanya Eza AI di search bar.",
  },
  {
    id: "metode-pembayaran",
    category: "PEMBAYARAN",
    question: "Metode pembayaran apa saja yang tersedia?",
    answer:
      "Tersedia pembayaran melalui Transfer Bank, Virtual Account, QRIS, E-Wallet, dan Kartu Pembayaran yang terintegrasi di halaman checkout untuk verifikasi cepat.",
  },
  {
    id: "lama-pengiriman",
    category: "PENGIRIMAN",
    question: "Berapa lama proses & pengiriman?",
    answer:
      "Pesanan diproses dalam 24 jam (hari kerja), dikemas dengan bubble-wrap berlapis serta asuransi penuh, lalu dikirim via pilihan kurir terpercaya lengkap dengan nomor resi/tracking.",
  },
  {
    id: "hitung-ongkir",
    category: "PENGIRIMAN",
    question: "Bagaimana perhitungan ongkos kirim?",
    answer:
      "Ongkos kirim dihitung otomatis saat checkout berdasarkan alamat tujuan, total berat paket kamera/lensa, dan layanan kurir yang Anda pilih.",
  },
  {
    id: "kebijakan-retur",
    category: "GARANSI",
    question: "Bagaimana kebijakan retur & klaim garansi?",
    answer:
      "Barang salah kirim, rusak pengiriman, atau cacat awal dapat diajukan maksimal dalam 7 hari setelah diterima dengan video unboxing. Untuk kendala selama masa garansi resmi, silakan hubungi tim dukungan melalui halaman Kontak.",
  },
  {
    id: "pre-order",
    category: "PEMESANAN",
    question: "Apakah bisa pre-order?",
    answer:
      "Bisa! Berbagai bodi kamera flagship dan lensa rilis terbaru (Sony, Fujifilm, Canon, Nikon, DJI) tersedia untuk ditanyakan estimasi pre-order-nya. Hubungi tim kami lewat halaman Kontak atau WhatsApp.",
  },
  {
    id: "wajib-akun",
    category: "PEMESANAN",
    question: "Apakah harus punya akun untuk belanja?",
    answer:
      "Ya! Anda perlu masuk ke akun agar riwayat transaksi, daftar alamat tersimpan, dan pemantauan status pesanan melalui menu Akun maupun halaman Lacak Pesanan tersimpan dengan aman.",
  },
];

/**
 * Daftar FAQ interaktif dengan filter pill per kategori dan kartu akordeon.
 */
export function DaftarFaq() {
  const [kategoriAktif, setKategoriAktif] = useState<"ALL" | FaqKategori>(
    "ALL",
  );
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);

  const daftarTersaring = useMemo(
    () =>
      kategoriAktif === "ALL"
        ? FAQ
        : FAQ.filter((item) => item.category === kategoriAktif),
    [kategoriAktif],
  );

  function toggleItem(id: string) {
    setCollapsedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setKategoriAktif("ALL")}
          className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
            kategoriAktif === "ALL"
              ? "bg-[#171717] text-[#FFD400]"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          Semua ({FAQ.length})
        </button>

        {daftarKategori.map((kat) => {
          const jumlah = FAQ.filter(
            (item) => item.category === kat.value,
          ).length;

          if (jumlah === 0) return null;

          const aktif = kategoriAktif === kat.value;

          return (
            <button
              key={kat.value}
              type="button"
              onClick={() => setKategoriAktif(kat.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                aktif
                  ? "bg-[#171717] text-[#FFD400]"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {kat.label} ({jumlah})
            </button>
          );
        })}
      </div>

      <div className="space-y-3.5">
        {daftarTersaring.map((item) => {
          const terbuka = !collapsedIds.includes(item.id);

          return (
            <div
              key={item.id}
              className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-2xs transition-all"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={terbuka}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FFFDF2]/70"
              >
                <div className="space-y-0.5">
                  <span className="block text-[9px] font-extrabold uppercase tracking-wider text-[#C99700]">
                    {labelKategoriMap[item.category]}
                  </span>
                  <span className="text-xs font-extrabold text-[#171717] sm:text-[13px]">
                    {item.question}
                  </span>
                </div>

                {terbuka ? (
                  <ChevronUp className="size-4 shrink-0 text-gray-500" />
                ) : (
                  <ChevronDown className="size-4 shrink-0 text-gray-500" />
                )}
              </button>

              {terbuka && (
                <div className="px-5 pb-4 pt-0.5 text-xs leading-relaxed text-gray-600">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { T } from "@/i18n/text";

import Link from "next/link";

import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Check,
  CreditCard,
  Headphones,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";

const LOKASI_TOKO =
  process.env.NEXT_PUBLIC_STORE_ADDRESS?.trim() ||
  "Indonesia · Official Pro Gear";

const statistikToko = [
  { nilai: "100%", label: "Produk Original" },
  { nilai: "24 Jam", label: "Proses Pengiriman" },
  { nilai: "5.0★", label: "Rating Toko" },
  { nilai: "1.000+", label: "Pesanan Terkirim" },
];

const poinCerita = [
  "100% original & bergaransi resmi",
  "Dikemas bubble-wrap & diasuransikan",
  "Bisa QRIS, Virtual Account, E-Wallet & Transfer Bank",
];

interface KeunggulanItem {
  judul: string;
  deskripsi: string;
  icon: LucideIcon;
}

const keunggulanToko: KeunggulanItem[] = [
  {
    judul: "100% Original",
    deskripsi:
      "Semua kamera & lensa dijamin asli & bergaransi resmi. Bebas barang rekondisi/BM.",
    icon: BadgeCheck,
  },
  {
    judul: "Pengiriman Cepat",
    deskripsi:
      "Dikirim ke seluruh Indonesia dengan tracking real-time, proses 24 jam.",
    icon: Truck,
  },
  {
    judul: "Kemasan Aman",
    deskripsi:
      "Bubble-wrap berlapis & asuransi penuh untuk setiap bodi kamera dan optik lensa.",
    icon: ShieldCheck,
  },
  {
    judul: "Pembayaran Fleksibel",
    deskripsi:
      "QRIS, Virtual Account, E-Wallet & Transfer Bank — verifikasi cepat dan aman.",
    icon: CreditCard,
  },
  {
    judul: "Support Responsif",
    deskripsi:
      "Tim kami siap bantu konsultasi kamera & lensa lewat WhatsApp dan asisten Eza AI.",
    icon: Headphones,
  },
  {
    judul: "Garansi 7 Hari",
    deskripsi:
      "Barang cacat pabrik? Lapor dalam 7 hari dengan video unboxing untuk penggantian.",
    icon: RotateCcw,
  },
];

/**
 * Konten utama halaman Tentang Kami ZUGOCAM: statistik, cerita brand,
 * daftar keunggulan layanan, dan banner CTA bawah.
 */
export function KontenTentangKami() {
  return (
    <>
      <section className="bg-white px-4 py-10 md:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {statistikToko.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-gray-200/80 bg-white px-4 py-6 text-center shadow-2xs"
              >
                <p className="text-2xl font-black tracking-tight text-[#171717] sm:text-3xl">
                  <T>{item.nilai}</T>
                </p>
                <p className="mt-1 text-[11px] font-medium text-gray-500">
                  <T>{item.label}</T>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F4F5F7] px-4 py-14 md:py-16">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#C99700]">
              <T>{"CERITA KAMI"}</T>
            </p>

            <h2 className="border-l-4 border-[#FFD400] pl-3 text-xl font-black leading-snug text-[#171717] sm:text-2xl md:text-[26px]">
              <T>{"Dibangun oleh fotografer, untuk fotografer"}</T>
            </h2>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
              <p>
                <T>
                  {
                    "ZUGOCAM lahir dari kecintaan pada dunia fotografi & videografi. Kami percaya setiap kreator dan fotografer berhak mendapatkan kamera dan optik original dengan pelayanan terbaik — tanpa drama barang rekondisi atau pengiriman yang asal."
                  }
                </T>
              </p>
              <p>
                <T>
                  {
                    "Dari mirrorless Sony & Fujifilm, DSLR Canon & Nikon, lensa prime Sigma & Tamron, hingga drone & perlengkapan studio, kami kurasi gear terbaik dan kirim langsung ke tangan Anda dengan kemasan standar profesional."
                  }
                </T>
              </p>
            </div>

            <ul className="mt-5 space-y-2">
              {poinCerita.map((poin) => (
                <li
                  key={poin}
                  className="flex items-center gap-2 text-xs font-medium text-[#171717]"
                >
                  <Check
                    className="size-3.5 shrink-0 text-[#C99700]"
                    strokeWidth={2.5}
                  />
                  <span>
                    <T>{poin}</T>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <Link
                href="/produk"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFD400] px-6 py-3 text-xs font-extrabold text-[#171717] shadow-xs transition-all hover:bg-[#E9BD00]"
              >
                <span>
                  <T>{"Mulai belanja"}</T>
                </span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          <div className="mx-auto flex aspect-square w-full max-w-md flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-[#FFE01B] via-[#FFD400] to-[#F2C200] p-8 text-center shadow-md">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-[#171717] shadow-sm">
              <Camera className="size-8 text-[#FFD400]" />
            </div>
            <h3 className="text-base font-extrabold tracking-tight text-[#171717] sm:text-lg">
              ZUGOCAM Photography &amp; Gear
            </h3>
            <p className="mt-1 text-xs font-medium text-[#171717]/75">
              <T>{LOKASI_TOKO}</T>
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 md:py-16">
        <div className="mx-auto max-w-5xl">
          <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#C99700]">
            <T>{"KENAPA ZUGOCAM"}</T>
          </p>
          <h2 className="border-l-4 border-[#FFD400] pl-3 text-xl font-black tracking-tight text-[#171717] sm:text-2xl">
            <T>{"Kenyamanan belanja fotografer"}</T>
          </h2>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {keunggulanToko.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.judul}
                  className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm"
                >
                  <div className="mb-3.5 flex size-10 items-center justify-center rounded-xl bg-[#FEF9C3]">
                    <Icon className="size-5 text-[#171717]" />
                  </div>
                  <h3 className="text-sm font-extrabold text-[#171717]">
                    <T>{item.judul}</T>
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                    <T>{item.deskripsi}</T>
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 pb-16 pt-2">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#FFD400] px-6 py-7 shadow-xs sm:px-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-black tracking-tight text-[#171717] sm:text-2xl">
                <T>{"Siap upgrade gear kameramu?"}</T>
              </h2>
              <p className="mt-1 text-xs font-medium text-[#171717]/80">
                <T>
                  {
                    "Ratusan kamera & lensa original menunggu. Belanja sekarang atau hubungi kami dulu."
                  }
                </T>
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href="/produk"
                className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-5 py-3 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-[#2c2c2c]"
              >
                <span>
                  <T>{"Belanja Sekarang"}</T>
                </span>
                <ArrowRight className="size-3.5" />
              </Link>

              <Link
                href="/kontak"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#171717] bg-transparent px-5 py-3 text-xs font-extrabold text-[#171717] transition-colors hover:bg-[#171717]/10"
              >
                <MessageCircle className="size-3.5" />
                <span>
                  <T>{"Hubungi Kami"}</T>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

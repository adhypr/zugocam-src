import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Camera, Package, Tag } from "lucide-react";
import { T } from "@/i18n/text";

const manfaat = [
  {
    ikon: Camera,
    judul: "Temukan Produk Favorit.",
    isi: "Simpan kamera dan perlengkapan pilihan Anda.",
  },
  {
    ikon: Package,
    judul: "Pantau Pesanan Anda.",
    isi: "Kelola transaksi dan lacak pengiriman dengan mudah.",
  },
  {
    ikon: Tag,
    judul: "Nikmati Promo Eksklusif.",
    isi: "Temukan penawaran untuk mendukung kreativitas Anda.",
  },
];

function LogoAutentikasi() {
  return (
    <Link
      href="/"
      aria-label="ZUGOCAM — Beranda"
      className="inline-flex shrink-0 items-center gap-3"
    >
      <Camera className="size-8 sm:size-9" strokeWidth={1.8} />
      <span className="text-xl font-black tracking-tight sm:text-2xl">
        ZUGOCAM
      </span>
    </Link>
  );
}

export function KartuAutentikasi({
  daftar = false,
  children,
}: {
  daftar?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="bg-[#F4F5F7] px-4 py-10 font-sans text-[#171717] antialiased sm:px-6 md:py-16">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-sm">
        <div className="grid lg:grid-cols-[53%_47%]">
          <aside className="relative isolate overflow-hidden bg-[#FFD400] px-6 py-7 sm:px-10 lg:min-h-[740px] lg:px-8 lg:py-9 xl:px-10">
            <div className="relative z-10 flex items-center gap-5 xl:gap-7">
              <LogoAutentikasi />
              <p className="hidden border-l-2 border-[#171717] pl-5 text-xs font-semibold uppercase leading-snug sm:block lg:hidden xl:block xl:text-[10px]">
                <T>Kamera &amp; perlengkapan</T>
                <br />
                <T>fotografi profesional</T>
              </p>
            </div>
            <div className="relative z-10 mt-8 max-w-[680px] lg:mt-9">
              <h2 className="text-3xl font-bold uppercase leading-[1.06] tracking-tight sm:text-4xl lg:text-[2.25rem] xl:text-[2.6rem]">
                <T>
                  {daftar
                    ? "Mulai perjalanan fotografi Anda."
                    : "Selamat datang kembali."}
                </T>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed lg:text-base xl:text-lg">
                <T>
                  {daftar
                    ? "Buat akun ZUGOCAM dan temukan kamera, lensa, serta perlengkapan fotografi terbaik untuk mendukung kreativitas Anda."
                    : "Masuk ke akun ZUGOCAM dan lanjutkan perjalanan fotografi Anda bersama koleksi kamera dan perlengkapan terbaik."}
                </T>
              </p>
            </div>
            <ul className="relative z-10 mt-8 hidden w-[230px] space-y-5 lg:block xl:mt-9">
              {manfaat.map(({ ikon: Ikon, judul, isi }) => (
                <li key={judul} className="flex items-start gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-sm border-2 border-[#171717]">
                    <Ikon size={27} strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold leading-snug">
                      <T>{judul}</T>
                    </p>
                    {daftar && (
                      <p className="mt-1 text-xs leading-relaxed">
                        <T>{isi}</T>
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-36 bg-linear-to-t from-[#EFBF00]/50 to-transparent lg:block" />
            <Image
              src="/images/autentikasi/perlengkapan-fotografi.png"
              alt="Kamera mirrorless, lensa, drone, tripod, dan lampu fotografi"
              width={1536}
              height={1024}
              sizes="(min-width: 1280px) 610px, (min-width: 1024px) 53vw, 1px"
              priority
              className="pointer-events-none absolute bottom-3 right-0 hidden w-full object-contain lg:block"
            />
          </aside>
          <div className="flex items-start justify-center px-6 py-9 sm:px-10 lg:px-8 lg:py-9 xl:px-10">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

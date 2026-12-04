import Link from "next/link";

import {
  Aperture,
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  Drone,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";

const kategori = [
  {
    nama: "Kamera",
    deskripsi: "Mirrorless, DSLR, dan kamera digital pilihan.",
    icon: Camera,
    href: "/kategori?slug=kamera",
  },
  {
    nama: "Lensa",
    deskripsi: "Lensa prime dan zoom untuk berbagai kebutuhan fotografi.",
    icon: Aperture,
    href: "/kategori?slug=lensa",
  },
  {
    nama: "Drone",
    deskripsi: "Perlengkapan fotografi dan sinematografi udara.",
    icon: Drone,
    href: "/kategori?slug=drone",
  },
];

const jaminanToko = [
  {
    judul: "100% Original",
    subjudul: "Garansi resmi distributor Indonesia",
    icon: ShieldCheck,
  },
  {
    judul: "Pengiriman Cepat",
    subjudul: "Asuransi penuh & tracking realtime",
    icon: Truck,
  },
  {
    judul: "Packing Aman",
    subjudul: "Bubble wrap tebal & opsi packing kayu",
    icon: PackageCheck,
  },
  {
    judul: "Asisten Eza AI",
    subjudul: "Rekomendasi kamera sesuai kebutuhanmu",
    icon: Bot,
  },
];

export default function HomePage() {
  return (
    <div className="bg-[#F4F5F7]">
      {/* Hero Bento Section */}
      <section className="container-zugocam pt-6 pb-6">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Banner Utama */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#FFD400] p-7 sm:p-9 lg:col-span-8">
            <div className="grid items-center gap-6 md:grid-cols-[1.2fr_0.85fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#FFD400]">
                  <Camera size={13} />
                  <span>ZUGOCAM · OFFICIAL CAMERA STORE</span>
                </div>

                <h1 className="mt-4 text-3xl font-black leading-[1.12] tracking-tight text-[#171717] sm:text-4xl">
                  PREMIUM CAMERA &amp; PHOTOGRAPHY STORE
                </h1>

                <p className="mt-3 max-w-md text-xs leading-relaxed text-[#171717]/80 sm:text-sm">
                  Temukan koleksi Mirrorless, DSLR, Lensa Prime, Drone, dan
                  perlengkapan studio pilihan dengan garansi resmi terbaik.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/produk"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#171717] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#2c2c2c]"
                  >
                    <ShoppingBag size={15} className="text-[#FFD400]" />
                    <span>Belanja Sekarang</span>
                  </Link>

                  <Link
                    href="/artikel"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#171717]/25 bg-white/80 px-5 py-3 text-xs font-extrabold text-[#171717] transition-colors hover:bg-white"
                  >
                    <Sparkles size={15} />
                    <span>Tips Fotografi</span>
                  </Link>
                </div>
              </div>

              <div className="relative flex min-h-[210px] flex-col items-center justify-center rounded-2xl bg-[#171717] p-6 text-white shadow-xl">
                <span className="absolute right-3 top-3 rounded-lg bg-[#FFD400] px-2.5 py-1 text-[10px] font-black uppercase text-[#171717]">
                  100% Original
                </span>

                <Camera
                  size={84}
                  strokeWidth={1.3}
                  className="text-[#FFD400]"
                />

                <div className="mt-4 flex w-full items-center justify-between border-t border-white/15 pt-3 text-[10px] font-bold uppercase tracking-wider">
                  <span className="text-[#FFD400]">ZUGOCAM SERIES</span>
                  <span className="text-gray-300">GARANSI RESMI</span>
                </div>
              </div>
            </div>

            {/* Trust Strip di dalam Hero */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#171717] px-4 py-3 text-[11px] font-bold text-white">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[#FFD400]" />
                  100% Original Product
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck size={14} className="text-[#FFD400]" />
                  Fast Shipping
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[#FFD400]" />
                  Secure Packaging
                </span>
              </div>

              <span className="rounded-lg bg-[#FFD400] px-3 py-1 text-[10px] font-black uppercase text-[#171717]">
                Indonesia Wide Shipping
              </span>
            </div>
          </div>

          {/* 2 Kartu Promo Kanan */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            <Link
              href="/kategori?slug=lensa"
              className="group flex flex-col justify-between rounded-3xl bg-[#171717] p-6 text-white transition-transform hover:-translate-y-0.5"
            >
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                  Optical Precision
                </p>
                <h2 className="mt-2 text-xl font-black leading-snug text-white">
                  Lensa Prime &amp; Zoom Pilihan
                </h2>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FFD400]">
                Jelajahi Lensa
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>

            <Link
              href="/flash-sale"
              className="group flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#1B2A4A] to-[#0F172A] p-6 text-white transition-transform hover:-translate-y-0.5"
            >
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-sky-300">
                  Promo Terbatas
                </p>
                <h2 className="mt-2 text-xl font-black leading-snug text-white">
                  Flash Sale Kamera &amp; Gear
                </h2>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FFD400]">
                Lihat Flash Sale
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          </div>
        </div>

        {/* 4 Highlight Strip di bawah Hero */}
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          {jaminanToko.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.judul} className="flex items-center gap-3 px-2">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF5B8] text-[#927500]">
                  <Icon size={20} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#171717]">
                    {item.judul}
                  </p>
                  <p className="truncate text-[11px] text-[#737987]">
                    {item.subjudul}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Kategori Unggulan */}
      <section className="container-zugocam py-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#C5A000]">
              Explore Categories
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#171717] md:text-3xl">
              Jelajahi Kategori
            </h2>
          </div>

          <Link
            href="/kategori"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#171717] hover:text-[#B18E00]"
          >
            Semua Kategori
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {kategori.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.nama}
                href={item.href}
                className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFD400] hover:shadow-lg"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-[#FFF5B8] text-[#171717] transition-colors group-hover:bg-[#FFD400]">
                  <Icon size={24} />
                </span>

                <h3 className="mt-5 text-lg font-bold text-[#171717]">
                  {item.nama}
                </h3>

                <p className="mt-1.5 text-sm leading-6 text-[#737987]">
                  {item.deskripsi}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-[#171717]">
                  Jelajahi
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CTA Asisten Eza */}
      <section className="container-zugocam pb-14">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#171717] p-7 text-white md:flex-row md:items-center md:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FFD400]">
              ZUGOCAM Assistant
            </p>
            <h2 className="mt-2 text-2xl font-black md:text-3xl">
              Bingung memilih kamera?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-400">
              Kenali kebutuhan fotografimu dan temukan rekomendasi produk yang
              tepat bersama asisten AI Eza langsung dari bilah pencarian di atas.
            </p>
          </div>

          <Link
            href="/pencarian"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2.5 rounded-xl bg-[#FFD400] px-6 text-sm font-bold text-[#171717] transition-colors hover:bg-[#E9BD00]"
          >
            <span>Cari Produk Sekarang</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}

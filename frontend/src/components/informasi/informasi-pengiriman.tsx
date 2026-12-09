import { T } from "@/i18n/text";

import { MapPin, Package, Truck, ClipboardCheck } from "lucide-react";

// Informasi pengiriman Zugocam.
export function InformasiPengiriman() {
  const langkahPengiriman = [
    {
      title: "Pesanan dibuat",
      description: "Data pesanan disimpan setelah proses checkout berhasil.",
      icon: ClipboardCheck,
    },
    {
      title: "Pesanan diproses",
      description: "Toko mempersiapkan produk berdasarkan detail pesanan.",
      icon: Package,
    },
    {
      title: "Pesanan dikirim",
      description:
        "Informasi pengiriman akan diperbarui ketika data pengiriman tersedia.",
      icon: Truck,
    },
    {
      title: "Pesanan diterima",
      description:
        "Pelanggan dapat memeriksa status akhir melalui detail pesanan.",
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-none border border-[#E5E7EB] bg-[#171717] p-6 text-white sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
          <Truck className="size-6" />
        </div>

        <h2 className="mt-5 text-2xl font-extrabold">
          <T>{"Informasi pengiriman"}</T>
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-neutral-300">
          <T>
            {
              "Informasi biaya dan pilihan pengiriman harus mengikuti rincian yang ditampilkan saat checkout dan konfirmasi pesanan."
            }
          </T>
        </p>
      </section>

      <section>
        <h2 className="text-lg font-extrabold text-neutral-950">
          <T>{"Tahapan pesanan"}</T>
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {langkahPengiriman.map((langkah, index) => {
            const Icon = langkah.icon;

            return (
              <article
                key={langkah.title}
                className="flex gap-4 rounded-none border border-[#E5E7EB] bg-white p-5"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#FFFBEB] text-[#9A7D00]">
                  <Icon className="size-5" />
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    <T>{"Tahap "}</T>
                    {index + 1}
                  </p>

                  <h3 className="mt-1 text-sm font-extrabold text-neutral-950">
                    <T>{langkah.title}</T>
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-neutral-500">
                    <T>{langkah.description}</T>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-none border border-[#FFD400] bg-[#FFFBEB] p-5">
        <h2 className="text-sm font-extrabold text-neutral-950">
          <T>{"Biaya dan estimasi pengiriman"}</T>
        </h2>

        <p className="mt-2 text-xs leading-7 text-neutral-600">
          <T>
            {
              "Biaya, pilihan layanan, dan estimasi waktu pengiriman perlu diperiksa pada rincian transaksi. Tarif kurir dan estimasi tidak boleh dianggap tersedia sebelum sistem pengiriman dikonfigurasi."
            }
          </T>
        </p>
      </section>
    </div>
  );
}

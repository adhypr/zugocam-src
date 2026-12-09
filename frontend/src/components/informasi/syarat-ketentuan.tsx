import { T } from "@/i18n/text";

import {
  FileCheck2,
  ShoppingBag,
  CreditCard,
  Truck,
  Scale,
} from "lucide-react";

// Syarat dan ketentuan Zugocam.
export function SyaratKetentuan() {
  const bagian = [
    {
      title: "Penggunaan layanan",
      icon: FileCheck2,
      content: [
        "Pelanggan diharapkan memberikan informasi yang benar ketika membuat akun dan melakukan transaksi.",
        "Akun digunakan oleh pemiliknya. Pelanggan bertanggung jawab menjaga kerahasiaan kredensial akun.",
        "Layanan tidak boleh digunakan untuk tindakan penipuan, penyalahgunaan sistem, atau aktivitas yang melanggar hukum.",
      ],
    },
    {
      title: "Informasi produk dan ketersediaan",
      icon: ShoppingBag,
      content: [
        "Informasi produk ditampilkan berdasarkan data katalog yang tersedia pada sistem.",
        "Foto produk digunakan sebagai referensi visual. Perbedaan tampilan warna dapat terjadi karena perangkat dan kondisi layar.",
        "Ketersediaan stok dan harga perlu diperiksa kembali pada saat checkout.",
        "Pesanan hanya dapat diproses apabila validasi produk dan stok berhasil dilakukan oleh sistem.",
      ],
    },
    {
      title: "Pesanan dan pembayaran",
      icon: CreditCard,
      content: [
        "Pelanggan bertanggung jawab memeriksa produk, jumlah, alamat, dan informasi penerima sebelum membuat pesanan.",
        "Total transaksi mengikuti rincian yang dikonfirmasi pada proses checkout.",
        "Pembayaran dilakukan melalui metode dan instruksi resmi yang ditampilkan atau dikonfirmasi untuk pesanan tersebut.",
        "Status pembayaran mengikuti hasil verifikasi resmi, bukan hanya berdasarkan bukti transfer atau tangkapan layar.",
      ],
    },
    {
      title: "Pengiriman dan layanan purnajual",
      icon: Truck,
      content: [
        "Informasi biaya dan estimasi pengiriman mengikuti pilihan layanan yang tersedia pada saat transaksi.",
        "Perubahan status pengiriman mengikuti informasi yang diterima dan dicatat oleh sistem.",
        "Ketentuan retur, garansi, dan penanganan keluhan mengikuti kebijakan khusus yang berlaku untuk produk dan transaksi terkait.",
      ],
    },
    {
      title: "Ketentuan umum",
      icon: Scale,
      content: [
        "Zugocam dapat memperbarui tampilan, informasi, dan fungsi layanan untuk pengembangan sistem.",
        "Pelanggan diharapkan menggunakan informasi pada situs secara bertanggung jawab.",
        "Hal yang belum diatur dalam dokumen ini perlu dikonfirmasi melalui kanal resmi Zugocam sebelum transaksi dilakukan.",
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-none border border-[#E5E7EB] bg-[#171717] p-6 text-white sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-none bg-[#FFD400] text-[#171717]">
          <FileCheck2 className="size-6" />
        </div>

        <h2 className="mt-5 text-2xl font-extrabold">
          <T>{"Syarat dan ketentuan"}</T>
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-neutral-300">
          <T>
            {
              "Ketentuan umum untuk penggunaan situs, katalog produk, akun pelanggan, dan proses transaksi di Zugocam."
            }
          </T>
        </p>
      </section>

      {bagian.map((item, index) => {
        const Icon = item.icon;

        return (
          <section
            key={item.title}
            className="border-b border-neutral-200 pb-7 last:border-0"
          >
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#FFFBEB] text-[#9A7D00]">
                <Icon className="size-5" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  <T>{"Bagian "}</T>
                  {index + 1}
                </p>

                <h3 className="mt-1 text-lg font-extrabold text-neutral-950">
                  <T>{item.title}</T>
                </h3>

                <ul className="mt-4 space-y-3">
                  {item.content.map((paragraph) => (
                    <li
                      key={paragraph}
                      className="flex items-start gap-2 text-sm leading-7 text-neutral-600"
                    >
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-yellow-500" />

                      <span>
                        <T>{paragraph}</T>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );
      })}

      <section className="rounded-none border border-[#FFD400] bg-[#FFFBEB] p-5">
        <p className="text-xs leading-6 text-amber-900">
          <T>
            {
              "Dokumen ini merupakan naskah awal untuk halaman informasi situs. Sebelum diberlakukan sebagai perjanjian resmi, sesuaikan dengan kebijakan operasional, ketentuan retur, garansi, pembayaran, dan ketentuan hukum yang berlaku."
            }
          </T>
        </p>
      </section>
    </div>
  );
}

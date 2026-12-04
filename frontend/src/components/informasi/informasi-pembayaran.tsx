import {
  Banknote,
  QrCode,
  Wallet,
  ShieldCheck,
} from "lucide-react";

// Informasi metode pembayaran.
export function InformasiPembayaran() {
  const metode = [
    {
      title: "QRIS",
      description:
        "Gunakan QRIS hanya apabila instruksi dan kode pembayaran resmi tersedia pada pesanan.",
      icon: QrCode,
    },
    {
      title: "Transfer bank",
      description:
        "Pastikan rekening tujuan dan nominal pembayaran berasal dari instruksi resmi Zugocam.",
      icon: Banknote,
    },
    {
      title: "Bayar di tempat",
      description:
        "Ketersediaan metode COD bergantung pada kebijakan dan konfigurasi layanan toko.",
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="max-w-2xl">
        <p className="text-sm leading-7 text-neutral-600">
          Pilihan pembayaran yang bisa digunakan akan
          ditampilkan pada halaman checkout. Ikuti
          instruksi yang terkait dengan nomor pesananmu.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {metode.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.title}
              className="rounded-2xl border border-neutral-200 bg-white p-5"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
                <Icon className="size-5" />
              </div>

              <h2 className="mt-4 text-sm font-extrabold text-neutral-950">
                {item.title}
              </h2>

              <p className="mt-2 text-xs leading-6 text-neutral-500">
                {item.description}
              </p>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-green-200 bg-green-50 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-green-700" />

          <div>
            <h2 className="text-sm font-extrabold text-green-900">
              Periksa instruksi sebelum membayar
            </h2>

            <p className="mt-2 text-xs leading-6 text-green-800">
              Periksa nomor pesanan, nominal, dan tujuan
              pembayaran. Jangan mengirim dana ke rekening
              atau kode QR dari sumber yang tidak terverifikasi.
              Status lunas hanya mengikuti konfirmasi resmi
              dari sistem pembayaran atau pihak toko.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

import { T } from "@/i18n/text";

import { Banknote, QrCode, Wallet, ShieldCheck } from "lucide-react";

// Informasi metode pembayaran.
export function InformasiPembayaran() {
  const metode = [
    {
      title: "QRIS",
      description:
        "Pilih QRIS di halaman Midtrans dan ikuti instruksi pembayaran yang tersedia.",
      icon: QrCode,
    },
    {
      title: "Transfer bank",
      description:
        "Gunakan Virtual Account yang diterbitkan Midtrans untuk pesanan Anda.",
      icon: Banknote,
    },
    {
      title: "E-Wallet",
      description:
        "Pilih e-wallet yang tersedia di halaman pembayaran Midtrans.",
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="max-w-2xl">
        <p className="text-sm leading-7 text-neutral-600">
          <T>
            {
              "Seluruh pembayaran pesanan baru diproses melalui Midtrans. Pilih metode yang tersedia dan ikuti instruksi untuk nomor pesananmu."
            }
          </T>
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {metode.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.title}
              className="rounded-none border border-[#E5E7EB] bg-white p-5"
            >
              <div className="flex size-11 items-center justify-center rounded-none border border-[#E5E7EB] bg-[#FFFBEB] text-[#9A7D00]">
                <Icon className="size-5" />
              </div>

              <h2 className="mt-4 text-sm font-extrabold text-neutral-950">
                <T>{item.title}</T>
              </h2>

              <p className="mt-2 text-xs leading-6 text-neutral-500">
                <T>{item.description}</T>
              </p>
            </article>
          );
        })}
      </section>

      <section className="rounded-none border border-green-200 bg-green-50 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-green-700" />

          <div>
            <h2 className="text-sm font-extrabold text-green-900">
              <T>{"Periksa instruksi sebelum membayar"}</T>
            </h2>

            <p className="mt-2 text-xs leading-6 text-green-800">
              <T>
                {
                  "Periksa nomor pesanan, nominal, dan tujuan pembayaran. Jangan mengirim dana ke rekening atau kode QR dari sumber yang tidak terverifikasi. Status lunas hanya mengikuti konfirmasi resmi dari sistem pembayaran atau pihak toko."
                }
              </T>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

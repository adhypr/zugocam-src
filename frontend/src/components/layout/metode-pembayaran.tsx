import { T } from "@/i18n/text";

const metodePembayaran = [
  "Transfer Bank",
  "Virtual Account",
  "QRIS",
  "E-Wallet",
  "Kartu Pembayaran",
];

export function MetodePembayaran() {
  return (
    <section className="border-t border-white/10 py-6">
      <div className="container-zugocam flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-white/70">
          <T>{"Metode pembayaran"}</T>
        </p>

        <div className="flex flex-wrap gap-2">
          {metodePembayaran.map((metode) => (
            <span
              key={metode}
              className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#171717]"
            >
              <T>{metode}</T>
            </span>
          ))}
        </div>
      </div>

      <p className="container-zugocam mt-3 text-xs text-white/40">
        <T>
          {
            "Pilihan pembayaran yang tersedia akan mengikuti konfigurasi checkout."
          }
        </T>
      </p>
    </section>
  );
}

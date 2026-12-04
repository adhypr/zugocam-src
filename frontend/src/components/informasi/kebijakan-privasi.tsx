import {
  Database,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from "lucide-react";

// Kebijakan privasi Zugocam.
export function KebijakanPrivasi() {
  const bagian = [
    {
      title: "Informasi yang dikumpulkan",
      icon: Database,
      paragraphs: [
        "Informasi akun seperti nama dan alamat email dapat digunakan ketika pelanggan mendaftar dan menggunakan layanan.",
        "Informasi nomor telepon serta alamat pengiriman dapat disimpan ketika pelanggan mengelola profil atau membuat pesanan.",
        "Informasi transaksi seperti nomor pesanan, produk, jumlah, total pembayaran, dan status pesanan digunakan untuk mengelola pembelian.",
        "Alamat email dapat diproses untuk newsletter apabila pelanggan memberikan persetujuan berlangganan.",
      ],
    },
    {
      title: "Tujuan penggunaan data",
      icon: UserRound,
      paragraphs: [
        "Menyediakan fungsi akun, profil, dan alamat pelanggan.",
        "Memproses pesanan, pembayaran, dan pengiriman.",
        "Menyediakan bantuan pelanggan serta menangani pertanyaan terkait transaksi.",
        "Menjaga keamanan sistem, mencegah penyalahgunaan, dan mendukung kebutuhan operasional.",
        "Mengirim informasi newsletter sesuai persetujuan yang diberikan pelanggan.",
      ],
    },
    {
      title: "Perlindungan informasi",
      icon: LockKeyhole,
      paragraphs: [
        "Zugocam berupaya menerapkan kontrol keamanan teknis dan operasional untuk melindungi informasi pelanggan.",
        "Akses terhadap informasi dibatasi sesuai kebutuhan fungsi dan kewenangan.",
        "Pelanggan disarankan menjaga kerahasiaan kredensial akun dan tidak membagikan kode autentikasi kepada orang lain.",
      ],
    },
    {
      title: "Hak dan permintaan pelanggan",
      icon: ShieldCheck,
      paragraphs: [
        "Pelanggan dapat memeriksa dan memperbarui informasi profil yang disediakan pada halaman akun.",
        "Pelanggan dapat mengelola alamat tersimpan melalui akun masing-masing.",
        "Permintaan terkait data pribadi dapat disampaikan melalui kanal kontak resmi Zugocam.",
        "Permintaan penghapusan atau pembatasan pemrosesan dapat memerlukan pemeriksaan identitas dan mempertimbangkan kewajiban penyimpanan data transaksi yang berlaku.",
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-neutral-950 p-6 text-white sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-yellow-400 text-neutral-950">
          <ShieldCheck className="size-6" />
        </div>

        <h2 className="mt-5 text-2xl font-extrabold">
          Kebijakan privasi
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-neutral-300">
          Kami memahami pentingnya informasi pribadi.
          Halaman ini menjelaskan jenis data yang digunakan
          ketika pelanggan memakai layanan Zugocam dan
          bagaimana data tersebut mendukung operasional toko.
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
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
                <Icon className="size-5" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Bagian {index + 1}
                </p>

                <h3 className="mt-1 text-lg font-extrabold text-neutral-950">
                  {item.title}
                </h3>

                <div className="mt-4 space-y-3">
                  {item.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-sm leading-7 text-neutral-600"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
        <h3 className="text-sm font-extrabold text-neutral-950">
          Perubahan kebijakan
        </h3>

        <p className="mt-2 text-xs leading-7 text-neutral-600">
          Kebijakan ini dapat diperbarui ketika layanan,
          sistem, atau ketentuan yang berlaku berubah.
          Versi yang ditampilkan pada situs merupakan
          informasi yang perlu ditinjau sebelum diberlakukan
          sebagai dokumen kebijakan resmi.
        </p>
      </section>
    </div>
  );
}

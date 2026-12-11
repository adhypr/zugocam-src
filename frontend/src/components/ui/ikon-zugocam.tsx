import Image from "next/image";

const asetIkon = {
  promoAktif: "35-promo-aktif.svg",
  hadiah: "36-hadiah.svg",
  artikelTerbit: "37-artikel-terbit.svg",
  sistem: "38-sistem.svg",
  artikel: "31-artikel.svg",
  kategori: "32-kategori.svg",
  promo: "33-promo.svg",
  toko: "34-toko.svg",
  dashboard: "28-dashboard.svg",
  notifikasi: "29-notifikasi.svg",
  pengaturan: "30-pengaturan.svg",
  kamera: "01-kamera.png",
  aksesori: "02-tripod-kamera.png",
  lensa: "03-lensa-kamera.png",
  produkAsli: "04-produk-asli.png",
  drone: "05-drone.png",
  garansi: "06-garansi-resmi.png",
  pengiriman: "07-pengiriman-aman.png",
  layanan: "08-layanan-pelanggan.png",
  bank: "09-transfer-bank.png",
  qris: "10-pembayaran-qris.png",
  pesanan: "14-pesanan-pelanggan.png",
  alamat: "15-alamat-pengiriman.png",
  pelacakan: "16-pelacakan-pesanan.png",
  profil: "17-profil-pelanggan.png",
  retur: "18-retur-pengembalian-dana.png",
  favorit: "19-daftar-favorit.png",
  perbandingan: "20-perbandingan-produk.png",
  pembayaranBerhasil: "21-pembayaran-berhasil.png",
  pembayaranMenunggu: "22-pembayaran-menunggu.png",
  keranjang: "23-keranjang-kosong.png",
  ulasan: "24-ulasan-dan-penilaian.png",
  pembayaranGagal: "25-pembayaran-gagal.png",
  pesananDiterima: "26-pesanan-diterima.png",
  eza: "27-maskot-eza.png",
} as const;

export type NamaIkonZugocam = keyof typeof asetIkon;

// Label di sebelah ikon sudah menjelaskan fungsi, sehingga default alt kosong.
export function IkonZugocam({
  nama,
  ukuran = 48,
  className = "",
  alt = "",
}: {
  readonly nama: NamaIkonZugocam;
  readonly ukuran?: number;
  readonly className?: string;
  readonly alt?: string;
}) {
  return (
    <Image
      src={`/icons/ZUGOCAM/zugocam-ilustrasi-${asetIkon[nama]}`}
      alt={alt}
      width={ukuran}
      height={ukuran}
      sizes={`${ukuran}px`}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}

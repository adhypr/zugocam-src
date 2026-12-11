import Image from "next/image";

const asetIkon = {
  kamera: "01-kamera",
  aksesori: "02-tripod-kamera",
  lensa: "03-lensa-kamera",
  produkAsli: "04-produk-asli",
  drone: "05-drone",
  garansi: "06-garansi-resmi",
  pengiriman: "07-pengiriman-aman",
  layanan: "08-layanan-pelanggan",
  bank: "09-transfer-bank",
  qris: "10-pembayaran-qris",
  pesanan: "14-pesanan-pelanggan",
  alamat: "15-alamat-pengiriman",
  pelacakan: "16-pelacakan-pesanan",
  profil: "17-profil-pelanggan",
  retur: "18-retur-pengembalian-dana",
  favorit: "19-daftar-favorit",
  perbandingan: "20-perbandingan-produk",
  pembayaranBerhasil: "21-pembayaran-berhasil",
  pembayaranMenunggu: "22-pembayaran-menunggu",
  keranjang: "23-keranjang-kosong",
  ulasan: "24-ulasan-dan-penilaian",
  pembayaranGagal: "25-pembayaran-gagal",
  pesananDiterima: "26-pesanan-diterima",
  eza: "27-maskot-eza",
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
      src={`/icons/ZUGOCAM/zugocam-ilustrasi-${asetIkon[nama]}.png`}
      alt={alt}
      width={ukuran}
      height={ukuran}
      sizes={`${ukuran}px`}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}

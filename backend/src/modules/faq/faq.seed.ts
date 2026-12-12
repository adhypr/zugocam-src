import type { Prisma } from "../../generated/prisma/client.js";

export interface ItemSeedFaqBawaan {
  readonly slug: string;
  readonly category: string;
  readonly question: string;
  readonly answer: string;
  readonly sortOrder: number;
  readonly isFeatured: boolean;
}

/**
 * Daftar 17 FAQ bawaan ZUGOCAM untuk auto-seed ketika tabel FAQ masih kosong.
 */
export const DAFTAR_FAQ_BAWAAN: readonly ItemSeedFaqBawaan[] = [
  {
    slug: "apa-itu-zugocam",
    category: "UMUM",
    question: "Apa itu ZUGOCAM?",
    answer:
      "ZUGOCAM adalah toko kamera dan perlengkapan fotografi terpercaya yang menyediakan kamera mirrorless, DSLR, lensa prime/zoom, drone, action camera, hingga perlengkapan studio resmi dari berbagai brand ternama.",
    sortOrder: 1,
    isFeatured: true,
  },
  {
    slug: "produk-original",
    category: "UMUM",
    question: "Apakah semua produk di ZUGOCAM original & bergaransi resmi?",
    answer:
      "Ya. Semua produk kamera, lensa, drone, dan aksesoris di ZUGOCAM 100% original & bergaransi resmi — bebas barang rekondisi atau black market (BM). Kami hanya menjual barang asli dari distributor dan brand resmi.",
    sortOrder: 2,
    isFeatured: true,
  },
  {
    slug: "konsultasi-kamera",
    category: "UMUM",
    question: "Bagaimana jika saya masih bingung memilih kamera atau lensa?",
    answer:
      "Anda bisa menggunakan fitur Bandingkan Produk di katalog, bertanya langsung ke asisten AI Tanya Eza di search bar, atau berkonsultasi dengan tim kami melalui halaman Kontak / WhatsApp.",
    sortOrder: 3,
    isFeatured: false,
  },
  {
    slug: "cara-memesan",
    category: "CARA_BELANJA",
    question: "Bagaimana cara memesan produk di ZUGOCAM?",
    answer:
      "Pilih produk kamera atau lensa -> klik Tambah ke Keranjang atau lihat detail produk -> buka Keranjang & lanjut ke Checkout -> isi alamat pengiriman & pilih kurir -> pilih metode pembayaran -> selesaikan pembayaran.",
    sortOrder: 4,
    isFeatured: true,
  },
  {
    slug: "pre-order",
    category: "CARA_BELANJA",
    question: "Apakah bisa pre-order kamera atau lensa rilis terbaru?",
    answer:
      "Bisa! Berbagai bodi kamera flagship dan lensa rilis terbaru (Sony, Fujifilm, Canon, Nikon, DJI, Sigma) dapat ditanyakan ketersediaan dan estimasi pre-order-nya melalui tim kami di halaman Kontak atau WhatsApp.",
    sortOrder: 5,
    isFeatured: false,
  },
  {
    slug: "metode-pembayaran",
    category: "PEMBAYARAN",
    question: "Metode pembayaran apa saja yang tersedia?",
    answer:
      "Seluruh pembayaran diproses melalui Midtrans. Pilih Virtual Account, QRIS, e-wallet, atau kartu sesuai pilihan yang tersedia di halaman pembayaran Midtrans.",
    sortOrder: 6,
    isFeatured: false,
  },
  {
    slug: "konfirmasi-pembayaran",
    category: "PEMBAYARAN",
    question: "Berapa lama verifikasi pembayaran diproses?",
    answer:
      "Pembayaran melalui QRIS dan Virtual Account umumnya terverifikasi otomatis dalam hitungan menit. Status pembayaran selalu mengikuti konfirmasi resmi sistem pada halaman detail pesanan Anda.",
    sortOrder: 7,
    isFeatured: false,
  },
  {
    slug: "lama-pengiriman",
    category: "PENGIRIMAN",
    question: "Berapa lama proses & pengiriman pesanan?",
    answer:
      "Pesanan diproses maksimal dalam 24 jam (hari kerja), dikemas dengan bubble-wrap berlapis serta perlindungan ekstra untuk perangkat optik, lalu dikirim via kurir pilihan lengkap dengan nomor resi.",
    sortOrder: 8,
    isFeatured: false,
  },
  {
    slug: "hitung-ongkir",
    category: "PENGIRIMAN",
    question: "Bagaimana perhitungan ongkos kirim?",
    answer:
      "Ongkos kirim dihitung otomatis saat checkout berdasarkan alamat tujuan, total berat paket kamera/lensa, dan layanan kurir yang Anda pilih.",
    sortOrder: 9,
    isFeatured: false,
  },
  {
    slug: "cara-pakai-voucher",
    category: "PROMO",
    question: "Bagaimana cara menggunakan kode promo atau voucher?",
    answer:
      "Salin kode voucher yang aktif di halaman Promo, lalu masukkan kode tersebut pada kolom Kode Promo di halaman Keranjang atau saat Checkout sebelum melakukan pembayaran.",
    sortOrder: 10,
    isFeatured: false,
  },
  {
    slug: "syarat-promo",
    category: "PROMO",
    question: "Kenapa kode promo saya tidak dapat digunakan?",
    answer:
      "Pastikan masa berlaku promo masih aktif, minimal total belanja sudah terpenuhi, dan kode ditulis sesuai format tanpa spasi berlebih. Satu transaksi umumnya hanya dapat memakai satu kode promo.",
    sortOrder: 11,
    isFeatured: false,
  },
  {
    slug: "lacak-status-pesanan",
    category: "PESANAN",
    question: "Bagaimana cara melacak status pesanan saya?",
    answer:
      "Buka halaman Lacak Pesanan dan masukkan nomor referensi pesanan Anda (contoh: ZGO-...), atau masuk ke menu Akun -> Riwayat Pesanan untuk melihat pembaruan status pengiriman.",
    sortOrder: 12,
    isFeatured: false,
  },
  {
    slug: "ubah-batal-pesanan",
    category: "PESANAN",
    question: "Bisakah mengubah alamat atau membatalkan pesanan?",
    answer:
      "Perubahan alamat atau pembatalan hanya dapat dilakukan sebelum pesanan diproses dan diserahkan ke kurir. Segera hubungi tim support kami lewat halaman Kontak dengan menyertakan nomor pesanan Anda.",
    sortOrder: 13,
    isFeatured: false,
  },
  {
    slug: "kebijakan-retur",
    category: "GARANSI",
    question: "Bagaimana kebijakan retur & klaim garansi?",
    answer:
      "Barang salah kirim, rusak pengiriman, atau cacat pabrik awal dapat diajukan maksimal 7 hari setelah diterima dengan menyertakan video unboxing utuh tanpa jeda. Untuk kendala selama masa garansi resmi, silakan hubungi tim dukungan melalui halaman Kontak.",
    sortOrder: 14,
    isFeatured: false,
  },
  {
    slug: "dokumen-garansi",
    category: "GARANSI",
    question: "Apa saja yang perlu disiapkan saat klaim garansi?",
    answer:
      "Siapkan nomor pesanan/invoice ZUGOCAM, kartu garansi resmi distributor, kelengkapan boks/aksesori bawaan, serta video/foto kendala perangkat agar proses pengecekan berjalan lebih cepat.",
    sortOrder: 15,
    isFeatured: false,
  },
  {
    slug: "wajib-akun",
    category: "AKUN",
    question: "Apakah harus punya akun untuk belanja di ZUGOCAM?",
    answer:
      "Ya! Anda perlu masuk ke akun agar riwayat transaksi, daftar alamat tersimpan, wishlist, dan pemantauan status pesanan melalui menu Akun maupun halaman Lacak Pesanan tersimpan dengan aman.",
    sortOrder: 16,
    isFeatured: false,
  },
  {
    slug: "keamanan-akun",
    category: "AKUN",
    question: "Bagaimana menjaga keamanan akun ZUGOCAM saya?",
    answer:
      "Gunakan kata sandi yang kuat dan unik, jangan bagikan kredensial login kepada pihak mana pun, serta selalu perbarui data profil dan alamat pengiriman langsung melalui halaman Akun resmi.",
    sortOrder: 17,
    isFeatured: false,
  },
];

export function buatDataSeedFaqBawaan(
  sekarang: Date,
): Prisma.FaqCreateManyInput[] {
  return DAFTAR_FAQ_BAWAAN.map((item) => ({
    slug: item.slug,
    category: item.category,
    question: item.question,
    answer: item.answer,
    sortOrder: item.sortOrder,
    isFeatured: item.isFeatured,
    status: "PUBLISHED",
    publishedAt: sekarang,
  }));
}

export type FaqKategori =
  | "UMUM"
  | "CARA_BELANJA"
  | "PEMBAYARAN"
  | "PENGIRIMAN"
  | "PROMO"
  | "PESANAN"
  | "GARANSI"
  | "AKUN";

export interface FaqItem {
  readonly id: string;
  readonly category: FaqKategori;
  readonly question: string;
  readonly answer: string;
}

export interface FaqKategoriMeta {
  readonly value: FaqKategori;
  readonly label: string;
  readonly shortLabel: string;
}

export type IkonBantuanKey =
  | "shopping"
  | "payment"
  | "shipping"
  | "promo"
  | "order"
  | "warranty"
  | "camera"
  | "shield";

export interface KategoriBantuanItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: IkonBantuanKey;
  readonly faqCategory: FaqKategori;
  readonly steps: readonly string[];
  readonly tip: string;
  readonly actionLabel: string;
  readonly actionHref: string;
}

export interface TopikPopulerItem {
  readonly id: string;
  readonly title: string;
  readonly icon: IkonBantuanKey;
  readonly kategoriBantuanId: string;
}

export type KebijakanTabId =
  | "syarat-ketentuan"
  | "privasi"
  | "pengiriman"
  | "pembayaran"
  | "garansi-retur";

export interface KebijakanRingkasItem {
  readonly id: KebijakanTabId;
  readonly title: string;
  readonly description: string;
  readonly href: string;
}

const DEFAULT_WHATSAPP_RAW = "6281234567890";
const DEFAULT_WHATSAPP_DISPLAY = "+62 812-3456-7890";

const WHATSAPP_ENV_RAW =
  process.env.NEXT_PUBLIC_STORE_WHATSAPP?.replace(/\D/g, "") ?? "";

const WHATSAPP_RAW = WHATSAPP_ENV_RAW || DEFAULT_WHATSAPP_RAW;

const WHATSAPP_DISPLAY =
  process.env.NEXT_PUBLIC_STORE_WHATSAPP?.trim() || DEFAULT_WHATSAPP_DISPLAY;

const PHONE_DISPLAY =
  process.env.NEXT_PUBLIC_STORE_PHONE?.trim() || WHATSAPP_DISPLAY;

const PHONE_RAW = PHONE_DISPLAY.replace(/\D/g, "") || WHATSAPP_RAW;

export const STORE_CONTACT = {
  whatsappRaw: WHATSAPP_RAW,
  whatsappValid: /^[1-9]\d{7,14}$/.test(WHATSAPP_RAW),
  whatsappDisplay: WHATSAPP_DISPLAY,
  phoneRaw: PHONE_RAW,
  phoneValid: /^[1-9]\d{7,14}$/.test(PHONE_RAW),
  phoneDisplay: PHONE_DISPLAY,
  email: process.env.NEXT_PUBLIC_STORE_EMAIL?.trim() || "halo@zugocam.id",
  address:
    process.env.NEXT_PUBLIC_STORE_ADDRESS?.trim() ||
    "Denpasar, Bali, Indonesia",
  hours:
    process.env.NEXT_PUBLIC_STORE_HOURS?.trim() ||
    "Senin – Sabtu, 09.00 – 18.00 WITA",
  mapsEmbedUrl:
    process.env.NEXT_PUBLIC_STORE_MAPS_EMBED_URL?.trim() ||
    "https://maps.google.com/maps?q=-8.706035,115.219514&z=16&output=embed",
  mapsExternalUrl:
    process.env.NEXT_PUBLIC_STORE_MAPS_URL?.trim() ||
    "https://maps.app.goo.gl/YCwhbS392CFqF7gU7",
  socialHandle: "@zugocam.id",
} as const;

export const FAQ_KATEGORI: readonly FaqKategoriMeta[] = [
  { value: "UMUM", label: "Umum & Keaslian", shortLabel: "Umum" },
  { value: "CARA_BELANJA", label: "Cara Belanja", shortLabel: "Belanja" },
  { value: "PEMBAYARAN", label: "Pembayaran", shortLabel: "Pembayaran" },
  {
    value: "PENGIRIMAN",
    label: "Pengiriman & Ongkir",
    shortLabel: "Pengiriman",
  },
  { value: "PROMO", label: "Promo & Voucher", shortLabel: "Promo & Voucher" },
  { value: "PESANAN", label: "Pesanan & Pelacakan", shortLabel: "Pesanan" },
  { value: "GARANSI", label: "Garansi & Retur", shortLabel: "Garansi & Retur" },
  { value: "AKUN", label: "Akun & Keamanan", shortLabel: "Akun" },
];

export const FAQ_LABEL_MAP = Object.fromEntries(
  FAQ_KATEGORI.map((kategori) => [kategori.value, kategori.label]),
) as Record<FaqKategori, string>;

export const DAFTAR_FAQ: readonly FaqItem[] = [
  {
    id: "apa-itu-zugocam",
    category: "UMUM",
    question: "Apa itu ZUGOCAM?",
    answer:
      "ZUGOCAM adalah toko kamera dan perlengkapan fotografi terpercaya yang menyediakan kamera mirrorless, DSLR, lensa prime/zoom, drone, action camera, hingga perlengkapan studio resmi dari berbagai brand ternama.",
  },
  {
    id: "produk-original",
    category: "UMUM",
    question: "Apakah semua produk di ZUGOCAM original & bergaransi resmi?",
    answer:
      "Ya. Semua produk kamera, lensa, drone, dan aksesoris di ZUGOCAM 100% original & bergaransi resmi — bebas barang rekondisi atau black market (BM). Kami hanya menjual barang asli dari distributor dan brand resmi.",
  },
  {
    id: "konsultasi-kamera",
    category: "UMUM",
    question: "Bagaimana jika saya masih bingung memilih kamera atau lensa?",
    answer:
      "Anda bisa menggunakan fitur Bandingkan Produk di katalog, bertanya langsung ke asisten AI Tanya Eza di search bar, atau berkonsultasi dengan tim kami melalui halaman Kontak / WhatsApp.",
  },
  {
    id: "cara-memesan",
    category: "CARA_BELANJA",
    question: "Bagaimana cara memesan produk di ZUGOCAM?",
    answer:
      "Pilih produk kamera atau lensa -> klik Tambah ke Keranjang atau lihat detail produk -> buka Keranjang & lanjut ke Checkout -> isi alamat pengiriman & pilih kurir -> pilih metode pembayaran -> selesaikan pembayaran.",
  },
  {
    id: "pre-order",
    category: "CARA_BELANJA",
    question: "Apakah bisa pre-order kamera atau lensa rilis terbaru?",
    answer:
      "Bisa! Berbagai bodi kamera flagship dan lensa rilis terbaru (Sony, Fujifilm, Canon, Nikon, DJI, Sigma) dapat ditanyakan ketersediaan dan estimasi pre-order-nya melalui tim kami di halaman Kontak atau WhatsApp.",
  },
  {
    id: "metode-pembayaran",
    category: "PEMBAYARAN",
    question: "Metode pembayaran apa saja yang tersedia?",
    answer:
      "Tersedia pembayaran melalui Transfer Bank, Virtual Account (BCA, Mandiri, BNI, BRI), QRIS, E-Wallet, dan layanan pembayaran lain yang tampil di halaman checkout untuk verifikasi cepat.",
  },
  {
    id: "konfirmasi-pembayaran",
    category: "PEMBAYARAN",
    question: "Berapa lama verifikasi pembayaran diproses?",
    answer:
      "Pembayaran melalui QRIS dan Virtual Account umumnya terverifikasi otomatis dalam hitungan menit. Status pembayaran selalu mengikuti konfirmasi resmi sistem pada halaman detail pesanan Anda.",
  },
  {
    id: "lama-pengiriman",
    category: "PENGIRIMAN",
    question: "Berapa lama proses & pengiriman pesanan?",
    answer:
      "Pesanan diproses maksimal dalam 24 jam (hari kerja), dikemas dengan bubble-wrap berlapis serta perlindungan ekstra untuk perangkat optik, lalu dikirim via kurir pilihan lengkap dengan nomor resi.",
  },
  {
    id: "hitung-ongkir",
    category: "PENGIRIMAN",
    question: "Bagaimana perhitungan ongkos kirim?",
    answer:
      "Ongkos kirim dihitung otomatis saat checkout berdasarkan alamat tujuan, total berat paket kamera/lensa, dan layanan kurir yang Anda pilih.",
  },
  {
    id: "cara-pakai-voucher",
    category: "PROMO",
    question: "Bagaimana cara menggunakan kode promo atau voucher?",
    answer:
      "Salin kode voucher yang aktif di halaman Promo, lalu masukkan kode tersebut pada kolom Kode Promo di halaman Keranjang atau saat Checkout sebelum melakukan pembayaran.",
  },
  {
    id: "syarat-promo",
    category: "PROMO",
    question: "Kenapa kode promo saya tidak dapat digunakan?",
    answer:
      "Pastikan masa berlaku promo masih aktif, minimal total belanja sudah terpenuhi, dan kode ditulis sesuai format tanpa spasi berlebih. Satu transaksi umumnya hanya dapat memakai satu kode promo.",
  },
  {
    id: "lacak-status-pesanan",
    category: "PESANAN",
    question: "Bagaimana cara melacak status pesanan saya?",
    answer:
      "Buka halaman Lacak Pesanan dan masukkan nomor referensi pesanan Anda (contoh: ZGO-...), atau masuk ke menu Akun -> Riwayat Pesanan untuk melihat pembaruan status pengiriman.",
  },
  {
    id: "ubah-batal-pesanan",
    category: "PESANAN",
    question: "Bisakah mengubah alamat atau membatalkan pesanan?",
    answer:
      "Perubahan alamat atau pembatalan hanya dapat dilakukan sebelum pesanan diproses dan diserahkan ke kurir. Segera hubungi tim support kami lewat halaman Kontak dengan menyertakan nomor pesanan Anda.",
  },
  {
    id: "kebijakan-retur",
    category: "GARANSI",
    question: "Bagaimana kebijakan retur & klaim garansi?",
    answer:
      "Barang salah kirim, rusak pengiriman, atau cacat pabrik awal dapat diajukan maksimal 7 hari setelah diterima dengan menyertakan video unboxing utuh tanpa jeda. Untuk kendala selama masa garansi resmi, silakan hubungi tim dukungan melalui halaman Kontak.",
  },
  {
    id: "dokumen-garansi",
    category: "GARANSI",
    question: "Apa saja yang perlu disiapkan saat klaim garansi?",
    answer:
      "Siapkan nomor pesanan/invoice ZUGOCAM, kartu garansi resmi distributor, kelengkapan boks/aksesori bawaan, serta video/foto kendala perangkat agar proses pengecekan berjalan lebih cepat.",
  },
  {
    id: "wajib-akun",
    category: "AKUN",
    question: "Apakah harus punya akun untuk belanja di ZUGOCAM?",
    answer:
      "Ya! Anda perlu masuk ke akun agar riwayat transaksi, daftar alamat tersimpan, wishlist, dan pemantauan status pesanan melalui menu Akun maupun halaman Lacak Pesanan tersimpan dengan aman.",
  },
  {
    id: "keamanan-akun",
    category: "AKUN",
    question: "Bagaimana menjaga keamanan akun ZUGOCAM saya?",
    answer:
      "Gunakan kata sandi yang kuat dan unik, jangan bagikan kredensial login kepada pihak mana pun, serta selalu perbarui data profil dan alamat pengiriman langsung melalui halaman Akun resmi.",
  },
];

export const KATEGORI_BANTUAN: readonly KategoriBantuanItem[] = [
  {
    id: "cara-belanja",
    title: "Cara Belanja",
    description:
      "Panduan lengkap mulai dari daftar akun, memilih gear, hingga checkout.",
    icon: "shopping",
    faqCategory: "CARA_BELANJA",
    steps: [
      "Cari kamera, lensa, drone, atau aksesori melalui katalog atau fitur Bandingkan Produk.",
      "Masuk ke akun ZUGOCAM Anda lalu klik Tambah ke Keranjang pada produk pilihan.",
      "Buka halaman Keranjang, periksa jumlah barang, dan masukkan kode promo jika ada.",
      "Lanjutkan ke Checkout, isi atau pilih alamat pengiriman dan layanan kurir.",
      "Pilih metode pembayaran yang tersedia dan selesaikan transaksi sebelum batas waktu.",
    ],
    tip: "Masih ragu pilih bodi atau lensa? Pakai fitur Bandingkan Produk atau tanya asisten AI Eza di kolom pencarian.",
    actionLabel: "Jelajahi Katalog",
    actionHref: "/produk",
  },
  {
    id: "pembayaran",
    title: "Pembayaran",
    description:
      "Metode pembayaran QRIS, Virtual Account, transfer bank, dan verifikasi.",
    icon: "payment",
    faqCategory: "PEMBAYARAN",
    steps: [
      "Pilih metode pembayaran yang tampil pada halaman Checkout (QRIS, Transfer Bank, VA, atau opsi lain yang tersedia).",
      "Periksa kembali nominal tagihan dan nomor referensi pesanan sebelum melakukan transfer.",
      "Selesaikan pembayaran melalui aplikasi bank/e-wallet sesuai instruksi resmi.",
      "Pantau perubahan status pembayaran menjadi lunas pada detail pesanan Anda.",
    ],
    tip: "Jangan pernah mentransfer dana ke rekening atau QR code di luar instruksi resmi halaman pembayaran ZUGOCAM.",
    actionLabel: "Lihat Panduan Pembayaran",
    actionHref: "/kebijakan?tab=pembayaran",
  },
  {
    id: "pengiriman",
    title: "Pengiriman",
    description:
      "Layanan kurir, pengemasan aman berlapis, estimasi, dan pelacakan paket.",
    icon: "shipping",
    faqCategory: "PENGIRIMAN",
    steps: [
      "Pesanan terkonfirmasi diproses maksimal dalam 24 jam pada hari kerja.",
      "Setiap bodi kamera dan lensa dikemas dengan bubble-wrap berlapis serta proteksi ekstra.",
      "Nomor resi akan diperbarui otomatis setelah paket diserahkan ke pihak ekspedisi.",
      "Lacak posisi paket kapan saja melalui halaman Lacak Pesanan atau riwayat akun Anda.",
    ],
    tip: "Wajib rekam video unboxing tanpa jeda saat paket tiba sebagai syarat klaim jika terjadi kendala pengiriman.",
    actionLabel: "Lihat Info Pengiriman",
    actionHref: "/kebijakan?tab=pengiriman",
  },
  {
    id: "promo-voucher",
    title: "Promo & Voucher",
    description:
      "Info promo kamera, flash sale, cara pakai voucher, dan ketentuannya.",
    icon: "promo",
    faqCategory: "PROMO",
    steps: [
      "Kunjungi halaman Promo untuk melihat seluruh penawaran dan kode kupon aktif.",
      "Baca syarat minimal transaksi serta masa berlaku masing-masing kode promo.",
      "Masukkan kode voucher pada kolom promo di halaman Keranjang atau Checkout.",
      "Pastikan potongan harga sudah tampil di ringkasan belanja sebelum bayar.",
    ],
    tip: "Berlangganan newsletter di bagian bawah halaman agar tidak ketinggalan rilis promo eksklusif.",
    actionLabel: "Lihat Promo Aktif",
    actionHref: "/promo",
  },
  {
    id: "pesanan",
    title: "Pesanan",
    description:
      "Cek status pesanan, informasi pre-order gear terbaru, dan detail transaksi.",
    icon: "order",
    faqCategory: "PESANAN",
    steps: [
      "Catat nomor referensi pesanan Anda (format ZGO-...) setelah checkout berhasil.",
      "Masukkan nomor tersebut di halaman Lacak Pesanan atau buka menu Akun -> Pesanan.",
      "Jika butuh konfirmasi cepat atau info pre-order produk flagship, hubungi tim kami via Kontak.",
    ],
    tip: "Pembatalan atau ubah alamat hanya dapat diajukan sebelum pesanan berstatus dikirim.",
    actionLabel: "Lacak Pesanan",
    actionHref: "/lacak-pesanan",
  },
  {
    id: "retur-garansi",
    title: "Garansi & Retur",
    description:
      "Syarat, prosedur pengajuan retur 7 hari, dan klaim garansi resmi.",
    icon: "warranty",
    faqCategory: "GARANSI",
    steps: [
      "Siapkan video unboxing utuh dari awal paket dibuka beserta foto kendala produk.",
      "Ajukan laporan retur cacat awal/salah kirim maksimal 7 hari sejak barang diterima.",
      "Hubungi CS melalui halaman Kontak dengan melampirkan nomor pesanan & kartu garansi.",
      "Tim kami akan memandu proses verifikasi hingga penukaran unit atau klaim ke service center resmi.",
    ],
    tip: "Simpan dus asli, buku manual, dan kartu garansi distributor selama masa garansi berlaku.",
    actionLabel: "Lihat Kebijakan Garansi",
    actionHref: "/kebijakan?tab=garansi-retur",
  },
  {
    id: "produk-koleksi",
    title: "Produk & Keaslian",
    description:
      "Jaminan 100% original bergaransi resmi, spesifikasi, dan perbandingan.",
    icon: "camera",
    faqCategory: "UMUM",
    steps: [
      "Seluruh kamera, lensa, drone, dan aksesori berasal dari distributor resmi (bukan BM/rekondisi).",
      "Cek detail spesifikasi lengkap langsung di halaman masing-masing produk.",
      "Gunakan fitur Bandingkan untuk menjejerkan hingga beberapa gear sekaligus sebelum membeli.",
    ],
    tip: "Ingin tahu lebih jauh tentang standar kurasi & cerita ZUGOCAM? Cek halaman Tentang Kami.",
    actionLabel: "Tentang ZUGOCAM",
    actionHref: "/tentang-kami",
  },
  {
    id: "akun-keamanan",
    title: "Akun & Keamanan",
    description:
      "Login, registrasi akun, pengelolaan alamat tersimpan, dan privasi data.",
    icon: "shield",
    faqCategory: "AKUN",
    steps: [
      "Daftar atau masuk menggunakan email Anda melalui halaman Masuk / Daftar.",
      "Kelola data profil dan daftar alamat pengiriman di halaman Akun.",
      "Selalu jaga kerahasiaan kata sandi dan keluar dari perangkat bersama setelah bertransaksi.",
    ],
    tip: "Pelajari bagaimana kami melindungi data transaksi Anda di halaman Kebijakan Privasi.",
    actionLabel: "Buka Halaman Akun",
    actionHref: "/akun",
  },
];

export const TOPIK_POPULER: readonly TopikPopulerItem[] = [
  {
    id: "topik-cara-beli",
    title: "Cara Membeli Produk",
    icon: "shopping",
    kategoriBantuanId: "cara-belanja",
  },
  {
    id: "topik-pembayaran",
    title: "Metode Pembayaran",
    icon: "payment",
    kategoriBantuanId: "pembayaran",
  },
  {
    id: "topik-lacak",
    title: "Melacak Pesanan",
    icon: "shipping",
    kategoriBantuanId: "pesanan",
  },
  {
    id: "topik-voucher",
    title: "Cara Pakai Voucher",
    icon: "promo",
    kategoriBantuanId: "promo-voucher",
  },
  {
    id: "topik-garansi",
    title: "Garansi & Retur",
    icon: "warranty",
    kategoriBantuanId: "retur-garansi",
  },
  {
    id: "topik-akun",
    title: "Masalah Akun",
    icon: "shield",
    kategoriBantuanId: "akun-keamanan",
  },
];

export const DAFTAR_KEBIJAKAN_RINGKAS: readonly KebijakanRingkasItem[] = [
  {
    id: "syarat-ketentuan",
    title: "Syarat & Ketentuan",
    description:
      "Ketentuan penggunaan layanan, katalog, dan transaksi ZUGOCAM.",
    href: "/kebijakan?tab=syarat-ketentuan",
  },
  {
    id: "privasi",
    title: "Kebijakan Privasi",
    description:
      "Pengelolaan, penggunaan, dan perlindungan data pribadi pelanggan.",
    href: "/kebijakan?tab=privasi",
  },
  {
    id: "pengiriman",
    title: "Kebijakan Pengiriman",
    description:
      "Tahapan pemrosesan pesanan, pengemasan aman, dan ketentuan kurir.",
    href: "/kebijakan?tab=pengiriman",
  },
  {
    id: "garansi-retur",
    title: "Garansi & Retur",
    description:
      "Syarat, batas waktu 7 hari unboxing, dan prosedur klaim garansi resmi.",
    href: "/kebijakan?tab=garansi-retur",
  },
];

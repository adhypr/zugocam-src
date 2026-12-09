# Bahasa antarmuka toko

Toko mendukung `id` dan `en` melalui tombol ID/EN di header. Bahasa awal adalah
Indonesia. Pilihan disimpan pada `localStorage` dengan key
`zugocam-language-v1`, dipulihkan setelah hydration, dan disinkronkan antar-tab.
Admin belum dilokalkan; provider hanya dipasang di layout `(toko)`.

Teks Indonesia dalam komponen adalah sumber/fallback. Terjemahan Inggris ada di
`messages/en.json`, dengan teks sumber sebagai key. Gunakan `T` untuk teks JSX
dan `t` untuk placeholder, label aksesibilitas, validasi, atau notifikasi.

```tsx
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

function TombolBelanja() {
  const { t } = useBahasa();
  return (
    <button aria-label={t("Tambah ke Keranjang")}>
      <T>Belanja Sekarang</T>
    </button>
  );
}
```

`T` dapat dipakai dalam Server Components. Komponen yang memanggil `t` pada
atribut JSX harus berlangganan melalui `useBahasa()` agar ikut dirender ulang.
Callback event boleh mengimpor `t` langsung; fungsi tersebut membaca bahasa
terbaru sehingga tidak menyimpan bahasa lama dalam closure.

Kalimat dinamis menggunakan placeholder `{0}`, `{1}`, dan seterusnya di kamus,
misalnya `"{0} ditambahkan ke keranjang.": "{0} added to cart."`. Nama produk,
jumlah, dan nomor pesanan dipertahankan. Utamakan kalimat lengkap agar susunan
kata Inggris dapat berbeda dari Indonesia.

Jangan membungkus nama pelanggan/produk, deskripsi katalog, isi artikel,
ulasan pelanggan, atau pesan percakapan dengan `T`. Konten dari backend tidak
diterjemahkan otomatis. Salam pembuka dan label EZA dilokalkan di frontend;
jawaban EZA tetap mengikuti bahasa backend. URL, enum API, kode voucher,
nomor rekening, nilai form, dan mata uang IDR tetap memakai nilai aslinya.

Tahap ini belum menyediakan URL per locale atau metadata SEO per bahasa.
Halaman tetap dapat diprerender dalam bahasa awal Indonesia.

Jalankan `npm run test:i18n`, `npm run typecheck`, dan `npm run lint` untuk
memeriksa kamus, placeholder, preferensi tersimpan, dan komponen teks.

# Ukuran Font Toko

Admin membuka **Pengaturan → Ukuran Font** (`/admin/pengaturan`). Slider 90–120% memakai langkah 5%, dengan ukuran normal 100%. Geser slider, periksa pratinjau Mobile/Desktop, lalu klik **Simpan Ukuran Font**. Tombol **Kembalikan ke Default** mengembalikan draft ke 100%; perubahan tetap harus disimpan.

Perubahan draft hanya memengaruhi pratinjau. Sesudah disimpan, skala berlaku untuk halaman toko, produk, keranjang, checkout, dan akun pembeli. Ukuran dashboard admin tetap terpisah. Belum ada pengaturan ukuran font pribadi untuk pembeli.

Pratinjau memakai iframe dengan viewport 360 atau 1280 px agar breakpoint mobile tetap dapat diperiksa saat admin memakai desktop. Gambar pratinjau diperkecil agar muat di panel. Teks, kartu produk, dan formulir di dalamnya memakai CSS font yang sama dengan toko.

## Integrasi dengan pekerjaan responsif

Implementasi font berada di `frontend/src/styles/tipografi.css` dan diimpor oleh `globals.css`. Komponen `TipografiToko` membatasi skala ke layout toko. Aturan layout responsif di `globals.css` dan komponen toko tetap dipertahankan.

- Skala hanya mengubah font dan tinggi baris dengan panjang tetap; ukuran root `rem`, spacing, lebar layout, ikon, dan breakpoint tidak diubah.
- Ukuran standar Tailwind (`text-sm`, `sm:text-4xl`, dan seterusnya) menggunakan token font dalam scope toko.
- Utility ukuran tetap seperti `text-[11px]`, `md:text-[42px]`, dan `leading-6` ikut skala secara otomatis melalui functional utility Tailwind. Warna `text-[#...]` tetap berfungsi.
- Tinggi baris tanpa satuan, seperti `leading-relaxed` atau `leading-[1.12]`, mengikuti ukuran font tanpa dikalikan dua kali.
- Field input pada viewport di bawah 640 px memiliki ukuran minimum 16 px. Zoom bawaan browser tetap tersedia.
- Untuk komponen baru, gunakan utility font Tailwind, padding, dan `min-height` pada tombol yang boleh membesar. Ukuran font inline atau CSS tambahan yang memakai angka tetap perlu memakai variabel `--zugocam-font-scale` secara eksplisit.

## API dan database

Skala disimpan sebagai persentase integer `store_settings.fontScale`, default `100`.

- `PATCH /api/v1/admin/settings/store` menerima `{ "fontScale": 115 }`. Hanya role `ADMIN` yang diizinkan. Nilai di luar 90–120%, pecahan, dan bukan kelipatan 5 ditolak.
- GET pengaturan admin dan `GET /api/v1/settings/public` mengembalikan `fontScale`.
- Pengaturan profil toko, banner, dan font disimpan sebagai payload terpisah agar tidak saling menimpa.
- Frontend memakai 100% bila respons API lama belum menyediakan skala atau nilai tidak valid. Pengaturan publik dimuat ulang setiap 30 detik ketika halaman aktif.

## Deployment dan migrasi yang masih tertunda

**Produksi belum dimigrasi atau di-deploy untuk fitur banner dan font.** Migrasi lokal sudah diterapkan. Periksa daftar ini sebelum deployment:

- [ ] Produksi: `20261212090000_banner_beranda`.
- [ ] Produksi: `20261212100000_skala_font_toko`.
- [ ] Deploy backend setelah migrasi, lalu frontend.
- [ ] Periksa penyimpanan font dan banner melalui akun admin di produksi.

Karena `backend/` diabaikan Git pada branch `frontend`, perubahan font backend juga tersedia di `patches/tipografi-backend.patch`. Patch ini diterapkan **sesudah** patch banner; keduanya dapat diperiksa pada checkout backend berdasarkan commit `f4416d4`:

```bash
git apply --check patches/banner-beranda-backend.patch
git apply patches/banner-beranda-backend.patch
git apply --check patches/tipografi-backend.patch
git apply patches/tipografi-backend.patch
cd backend
npm run db-deploy
npm run build
npm test
```

Salin patch ke checkout backend jika belum tersedia di branch tersebut. Jangan menerapkan patch ulang bila perubahan sudah ada. Panduan banner ada di [banner-beranda.md](banner-beranda.md).

## Verifikasi

`npm test` di backend memeriksa validasi, akses admin, penyimpanan, reset, dan pemisahan pengaturan. `npm run test:tipografi` di frontend menguji CSS hasil kompilasi pada Chrome headless: skala 90/100/120%, viewport 320/768/1280 px, tinggi baris, warna, input mobile, serta ukuran admin dan root `rem` yang tetap. Perintah frontend membutuhkan Google Chrome; gunakan `CHROME_BIN` bila lokasi binarinya berbeda.

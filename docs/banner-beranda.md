# Banner Beranda

Admin membuka `/admin/pengaturan`, lalu memilih **Banner Beranda**.

1. Pilih slide untuk mengubah judul, deskripsi, teks kecil, badge, keterangan gambar, label tombol, dan tautan tombol utama.
2. Unggah gambar latar dan/atau gambar kanan. Format JPG, PNG, WebP, atau AVIF, maksimal 5 MB per gambar. Gambar latar disarankan 1920 × 720 piksel; gambar kanan dapat memakai PNG transparan.
3. Atur kegelapan latar agar teks tetap terbaca. Bila gambar kanan dihapus, slide memakai ilustrasi kamera, lensa, atau drone yang dipilih.
4. Tambah, hapus, atau urutkan maksimal 10 slide menggunakan tombol panah. Slide baru berstatus nonaktif sampai admin mengaktifkannya.
5. Periksa pratinjau dan klik **Simpan Banner Beranda**. Unggahan harus selesai sebelum perubahan bisa disimpan.

Tombol utama menerima tautan internal seperti `/produk`, `/promo`, atau `/produk?kategori=lensa`. Tombol Eza tetap membuka asisten; label kosong menyembunyikannya. Badge kosong juga disembunyikan.

Semua perubahan editor baru berlaku setelah disimpan. Semua slide nonaktif atau daftar kosong menyembunyikan banner beranda. Tiga slide bawaan tetap digunakan bila pengaturan banner belum pernah disimpan (`heroSlides: null`). API publik hanya mengirim slide aktif dalam urutan yang tersimpan.

## Backend dan deployment

Pengaturan disimpan sebagai JSON nullable di `store_settings.heroSlides`.

- `GET /api/v1/admin/settings` mengembalikan seluruh slide untuk editor admin.
- `PATCH /api/v1/admin/settings/store` menerima `{ "heroSlides": [...] }`; autentikasi dan role `ADMIN` diwajibkan.
- `GET /api/v1/settings/public` mengembalikan slide aktif untuk beranda.
- Unggahan memakai endpoint admin yang sudah tersedia: `POST /api/v1/admin/uploads`.

Repo memakai branch terpisah: direktori `backend/` diabaikan Git pada branch `frontend`. Perubahan backend tersedia secara lokal dan juga disertakan dalam `patches/banner-beranda-backend.patch`, berdasarkan commit backend `f4416d4`. Pada checkout backend yang belum memiliki perubahan ini:

```bash
git apply --check patches/banner-beranda-backend.patch
git apply patches/banner-beranda-backend.patch
cd backend
npm run db-deploy
npm run build
npm test
```

Salin patch ke checkout backend jika belum tersedia di branch tersebut. Migrasi yang diperlukan adalah `20261212090000_banner_beranda`. Terapkan migrasi sebelum menjalankan backend baru, lalu deploy frontend. Migrasi sudah dijalankan di database lokal; produksi belum diubah oleh implementasi ini. Penggantian isi banner berikutnya tidak memerlukan deploy ulang.

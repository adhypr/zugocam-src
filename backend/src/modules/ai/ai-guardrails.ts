// Respons tetap agar penolakan tidak bergantung pada kepatuhan model.
export const JAWABAN_BATAS_TOPIK =
  "Aku bisa membantu memilih produk, menjelaskan spesifikasi kamera dan perlengkapan fotografi, serta informasi toko ZUGOCAM. Untuk permintaan menulis atau menjalankan kode program, aku tidak bisa membantu. Mau cari produk atau bahas spesifikasi kamera?";

// Kode produk/promo tetap diperbolehkan; yang dibatasi adalah permintaan pemrograman.
const POLA_PERMINTAAN_KODE: readonly RegExp[] = [
  /\b(?:kode|code|skrip|script|program|snippet|fungsi|function|query)\s+(?:(?:dalam|in|bahasa|pemrograman)\s+)*(?:python|javascript|typescript|php|java|c\+\+|c#|ruby|golang|rust|sql|html|css)\b/i,
  /\b(?:buat(?:kan)?|bikin(?:kan)?|tulis(?:kan)?|generate|write|create|implement(?:asikan)?|debug|perbaiki|fix)\b[\s\S]{0,100}\b(?:skrip|script|program|snippet|function|sql|html|css)\b/i,
  /\b(?:buat(?:kan)?|bikin(?:kan)?|tulis(?:kan)?|generate|write|create|debug|perbaiki|fix)\b[\s\S]{0,100}\b(?:kode|code)\b(?!\s+(?:produk|barang|sku|promo|voucher|kupon|pembayaran|transaksi|pesanan|resi|error)\b)/i,
];

// Ini penyaring pola eksplisit, bukan pengenal sempurna seluruh variasi prompt injection.
export function memintaKodeProgram(pesan: string): boolean {
  const pesanNormal = pesan.normalize("NFKC");

  return POLA_PERMINTAAN_KODE.some((pola) => pola.test(pesanNormal));
}

// Menahan code fence dan pola sumber program yang jelas sebelum dikirim ke browser.
export function mengandungKodeProgram(jawaban: string): boolean {
  return (
    /```|~~~/.test(jawaban) ||
    /(?:^|\n)\s*(?:def\s+\w+\s*\(|(?:async\s+)?function\s+\w*\s*\(|(?:const|let|var)\s+\w+\s*=|(?:print|console\.log)\s*\(|return\s+\S|from\s+\w[\w.]*\s+import\s|import\s+[\w{*]|<\?php)/i.test(
      jawaban,
    )
  );
}

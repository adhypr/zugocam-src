import type { Produk } from "@/features/produk/produk.types";

import type { ItemKeranjang, ProdukKeranjang } from "./keranjang.types";

// Mengonversi data produk katalog menjadi payload ringkas keranjang/wishlist.
export function toProdukKeranjang(produk: Produk): ProdukKeranjang {
  return {
    id: produk.id,
    name: produk.name,
    slug: produk.slug,
    sku: produk.sku,
    brand: produk.brand,
    price: produk.price,
    stock: produk.stock,
    imageUrl: produk.imageUrl,
  };
}

// Memvalidasi parameter redirect ?next= agar hanya mengarah ke rute internal yang aman.
export function resolveSafeNextUrl(
  nextParam: string | null | undefined,
  fallback = "/",
): string {
  if (!nextParam) {
    return fallback;
  }

  const trimmed = nextParam.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }

  return trimmed;
}

// Menghitung jumlah seluruh unit produk dalam keranjang.
export function hitungJumlahItem(items: ItemKeranjang[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

// Menghitung jumlah jenis produk dalam keranjang.
export function hitungJumlahJenisProduk(items: ItemKeranjang[]): number {
  return items.length;
}

// Menghitung subtotal seluruh produk.
export function hitungSubtotalKeranjang(items: ItemKeranjang[]): number {
  return items.reduce((total, item) => {
    const harga = Number(item.price);

    if (!Number.isFinite(harga) || harga < 0) {
      return total;
    }

    return total + harga * item.quantity;
  }, 0);
}

// Membatasi kuantitas agar tidak melewati stok tersedia.
export function batasiKuantitas(quantity: number, stock: number): number {
  if (!Number.isFinite(quantity) || !Number.isFinite(stock) || stock < 1) {
    return 0;
  }

  return Math.max(1, Math.min(Math.floor(quantity), Math.floor(stock), 99));
}

// Memastikan harga produk valid sebelum disimpan.
export function normalisasiHarga(price: string | number): number | null {
  const harga = Number(price);

  if (!Number.isFinite(harga) || harga <= 0) {
    return null;
  }

  return harga;
}

// Informasi produk yang dapat dimasukkan ke keranjang.
export interface ProdukKeranjang {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  price: string | number;
  stock: number;
  imageUrl: string | null;
}

// Satu item produk yang tersimpan di keranjang.
export interface ItemKeranjang {
  productId: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  quantity: number;
  addedAt: string;
}

// Bentuk state dan aksi Zustand.
export interface KeranjangState {
  items: ItemKeranjang[];
  isHydrated: boolean;

  setHydrated: (value: boolean) => void;

  tambahItem: (
    produk: ProdukKeranjang,
    quantity?: number,
  ) => void;

  ubahKuantitas: (
    productId: string,
    quantity: number,
  ) => void;

  hapusItem: (productId: string) => void;

  kosongkanKeranjang: () => void;
}

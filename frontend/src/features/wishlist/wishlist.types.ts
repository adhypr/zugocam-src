import type { ProdukKeranjang } from "@/features/keranjang/keranjang.types";

/**
 * Item produk yang tersimpan di wishlist (mendukung pengguna tamu maupun login).
 */
export interface ItemWishlist extends ProdukKeranjang {
  categoryName?: string | null;
  addedAt: string;
}

export interface WishlistState {
  items: ItemWishlist[];
  isHydrated: boolean;

  setHydrated: (value: boolean) => void;
  toggleItem: (
    produk: ProdukKeranjang,
    categoryName?: string | null,
  ) => boolean;
  hapusItem: (productId: string) => void;
  kosongkanWishlist: () => void;
}

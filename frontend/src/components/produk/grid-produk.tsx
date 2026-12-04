import { KartuProduk } from "./kartu-produk";

import type {
  Produk,
} from "@/features/produk/produk.types";

interface GridProdukProps {
  readonly produk: readonly Produk[];
}

export function GridProduk({
  produk,
}: GridProdukProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {produk.map((item) => (
        <KartuProduk
          key={item.id}
          produk={item}
        />
      ))}
    </div>
  );
}

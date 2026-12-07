import { KartuProduk } from "./kartu-produk";

import type { Produk } from "@/features/produk/produk.types";

interface GridProdukProps {
  readonly produk: readonly Produk[];
  readonly tampilan?: "grid" | "list";
  readonly kolom?: 4 | 5;
}

export function GridProduk({
  produk,
  tampilan = "grid",
  kolom = 4,
}: GridProdukProps) {
  if (tampilan === "list") {
    return (
      <div className="space-y-3">
        {produk.map((item) => (
          <KartuProduk key={item.id} produk={item} tampilan="list" />
        ))}
      </div>
    );
  }

  const gridColsClass =
    kolom === 5
      ? "grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
      : "grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

  return (
    <div className={gridColsClass}>
      {produk.map((item) => (
        <KartuProduk key={item.id} produk={item} tampilan="grid" />
      ))}
    </div>
  );
}

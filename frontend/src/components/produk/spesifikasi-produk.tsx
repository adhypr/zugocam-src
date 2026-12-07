interface InfoProdukDasar {
  readonly name: string;
  readonly categoryName: string;
  readonly brand: string;
  readonly sku: string;
  readonly stock: number;
}

interface SpesifikasiProdukProps {
  readonly specifications: Record<string, unknown> | null;
  readonly produkInfo?: InfoProdukDasar;
}

function formatLabelSpec(kunci: string): string {
  return kunci
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
}

function formatNilaiSpec(nilai: unknown): string {
  if (nilai === null || nilai === undefined) return "-";
  if (typeof nilai === "boolean") return nilai ? "Ya" : "Tidak";
  if (Array.isArray(nilai)) return nilai.join(", ");
  if (typeof nilai === "string" || typeof nilai === "number") {
    return String(nilai);
  }
  return JSON.stringify(nilai);
}

export function SpesifikasiProduk({
  specifications,
  produkInfo,
}: SpesifikasiProdukProps) {
  const entriDasar: Array<[string, string]> = produkInfo
    ? [
        ["Nama Produk", produkInfo.name],
        ["Kategori", produkInfo.categoryName],
        ["Brand", produkInfo.brand],
        ["SKU", produkInfo.sku],
        [
          "Ketersediaan",
          produkInfo.stock > 0
            ? `Tersedia (${produkInfo.stock} unit)`
            : "Stok Habis",
        ],
      ]
    : [];

  const entriTeknis: Array<[string, string]> = specifications
    ? Object.entries(specifications).map(([kunci, nilai]) => [
        formatLabelSpec(kunci),
        formatNilaiSpec(nilai),
      ])
    : [];

  const semuaBaris = [...entriDasar, ...entriTeknis];

  if (semuaBaris.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2.5">
        <span className="h-5 w-1.5 bg-[#FFD400]" />
        <h2 className="text-sm font-black uppercase tracking-wide text-[#171717]">
          Spesifikasi Produk
        </h2>
      </div>

      <div className="overflow-hidden rounded-none border border-[#E5E7EB] bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <tbody className="divide-y divide-[#E5E7EB]">
            {semuaBaris.map(([label, nilai], index) => (
              <tr
                key={`${label}-${index}`}
                className={index % 2 === 0 ? "bg-[#F9FAFB]" : "bg-white"}
              >
                <th className="w-[40%] border-r border-[#E5E7EB] px-3.5 py-2.5 font-semibold text-[#525252]">
                  {label}
                </th>
                <td className="px-3.5 py-2.5 font-medium text-[#171717]">
                  {nilai}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

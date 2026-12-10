import { T } from "@/i18n/text";

import { formatLabelSpec, formatNilaiSpec } from "@/lib/spesifikasi-produk";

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

export function SpesifikasiProduk({
  specifications,
  produkInfo,
}: SpesifikasiProdukProps) {
  const entriDasar: Array<{
    label: string;
    nilai: string;
    terjemahkanNilai?: boolean;
  }> = produkInfo
    ? [
        { label: "Nama Produk", nilai: produkInfo.name },
        { label: "Kategori", nilai: produkInfo.categoryName },
        { label: "Brand", nilai: produkInfo.brand },
        { label: "SKU", nilai: produkInfo.sku },
        {
          label: "Ketersediaan",
          nilai:
            produkInfo.stock > 0
              ? `Tersedia (${produkInfo.stock} unit)`
              : "Stok Habis",
          terjemahkanNilai: true,
        },
      ]
    : [];

  const entriTeknis: Array<{
    label: string;
    nilai: string;
    terjemahkanNilai?: boolean;
  }> = specifications
    ? Object.entries(specifications).map(([kunci, nilai]) => ({
        label: formatLabelSpec(kunci),
        nilai: formatNilaiSpec(nilai),
      }))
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
          <T>{"Spesifikasi Produk"}</T>
        </h2>
      </div>

      <div className="overflow-hidden rounded-none border border-[#E5E7EB] bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <tbody className="divide-y divide-[#E5E7EB]">
            {semuaBaris.map((baris, index) => (
              <tr
                key={`${baris.label}-${index}`}
                className={index % 2 === 0 ? "bg-[#F9FAFB]" : "bg-white"}
              >
                <th className="w-[40%] border-r border-[#E5E7EB] px-3.5 py-2.5 font-semibold text-[#525252]">
                  <T>{baris.label}</T>
                </th>
                <td className="px-3.5 py-2.5 font-medium text-[#171717]">
                  {baris.terjemahkanNilai ? <T>{baris.nilai}</T> : baris.nilai}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

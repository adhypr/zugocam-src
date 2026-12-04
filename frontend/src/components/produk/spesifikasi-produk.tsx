import {
  Camera,
  Info,
} from "lucide-react";

interface SpesifikasiProdukProps {
  readonly specifications: Record<string, unknown> | null;
}

function formatNama(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase(),
    );
}

function formatNilai(value: unknown): string {
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "string" ||
        typeof item === "number",
    )
  ) {
    return value.join(", ");
  }

  return "Informasi tersedia";
}

export function SpesifikasiProduk({
  specifications,
}: SpesifikasiProdukProps) {
  const entries = Object.entries(
    specifications ?? {},
  ).filter(([, value]) => value !== null && value !== undefined);

  return (
    <section>
      <div className="mb-6 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-[#FFD400] text-[#171717]">
          <Camera size={23} />
        </span>

        <div>
          <h2 className="text-xl font-black text-[#171717]">
            Spesifikasi Produk
          </h2>

          <p className="text-xs text-[#858B96]">
            Informasi teknis produk
          </p>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] p-5 text-sm text-[#737987]">
          <Info size={19} className="shrink-0" />

          Spesifikasi produk belum tersedia.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E5E7EB]">
          {entries.map(([key, value], index) => (
            <div
              key={key}
              className={`grid grid-cols-2 gap-4 px-5 py-4 text-sm ${
                index % 2 === 0
                  ? "bg-[#F4F5F7]"
                  : "bg-white"
              }`}
            >
              <span className="font-semibold text-[#737987]">
                {formatNama(key)}
              </span>

              <span className="wrap-break-word text-right font-bold text-[#171717]">
                {formatNilai(value)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

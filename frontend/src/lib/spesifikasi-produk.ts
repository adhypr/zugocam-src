import type { Produk } from "@/features/produk/produk.types";

export function formatLabelSpec(kunci: string): string {
  return kunci
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase())
    .trim();
}

export function formatNilaiSpec(nilai: unknown): string {
  if (nilai === null || nilai === undefined) return "-";
  if (typeof nilai === "boolean") return nilai ? "Ya" : "Tidak";
  if (Array.isArray(nilai)) {
    const bersih = nilai.map((item) => String(item).trim()).filter(Boolean);
    return bersih.length > 0 ? bersih.join(", ") : "-";
  }
  if (typeof nilai === "string") {
    const trimmed = nilai.trim();
    return trimmed.length > 0 ? trimmed : "-";
  }
  if (typeof nilai === "number") {
    return String(nilai);
  }
  return JSON.stringify(nilai);
}

export interface EntriKunciSpec {
  readonly normalizedKey: string;
  readonly label: string;
}

export function ekstrakDaftarKunciSpec(
  items: readonly Produk[],
): EntriKunciSpec[] {
  const peta = new Map<string, EntriKunciSpec>();

  for (const item of items) {
    if (!item.specifications) continue;

    for (const key of Object.keys(item.specifications)) {
      const normalizedKey = key.trim().toLowerCase();
      if (!normalizedKey || peta.has(normalizedKey)) continue;

      peta.set(normalizedKey, {
        normalizedKey,
        label: formatLabelSpec(key),
      });
    }
  }

  return Array.from(peta.values());
}

export function ambilNilaiSpecProduk(
  produk: Produk,
  normalizedKey: string,
): string {
  if (!produk.specifications) return "-";

  for (const [key, value] of Object.entries(produk.specifications)) {
    if (key.trim().toLowerCase() === normalizedKey) {
      return formatNilaiSpec(value);
    }
  }

  return "-";
}

export function apakahBarisBerbeda(nilaiList: readonly string[]): boolean {
  const nilaiUnik = new Set(
    nilaiList.map((nilai) => nilai.trim().toLowerCase()),
  );
  return nilaiUnik.size > 1;
}

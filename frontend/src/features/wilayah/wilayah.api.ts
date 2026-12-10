export interface ItemWilayah {
  readonly id: string;
  readonly name: string;
}

const BASE_URL_WILAYAH = "https://www.emsifa.com/api-wilayah-indonesia/api";

const AKRONIM_WILAYAH = new Set(["DKI", "DI", "DIY"]);

/**
 * Mengubah huruf kapital penuh dari API Kemendagri (mis. "JAWA BARAT")
 * menjadi Title Case yang rapi, sambil mempertahankan akronim seperti DKI/DI.
 */
export function formatNamaWilayah(nama: string): string {
  return nama
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((kata) => {
      const upper = kata.toUpperCase();
      if (AKRONIM_WILAYAH.has(upper)) {
        return upper;
      }
      return upper.charAt(0) + upper.slice(1).toLowerCase();
    })
    .join(" ");
}

async function ambilJsonWilayah(endpoint: string): Promise<ItemWilayah[]> {
  const response = await fetch(`${BASE_URL_WILAYAH}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Gagal memuat daftar wilayah Indonesia.");
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .filter(
      (item): item is { id: string; name: string } =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as { id?: unknown }).id === "string" &&
        typeof (item as { name?: unknown }).name === "string",
    )
    .map((item) => ({
      id: item.id,
      name: formatNamaWilayah(item.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
}

export function ambilDaftarProvinsi(): Promise<ItemWilayah[]> {
  return ambilJsonWilayah("/provinces.json");
}

export function ambilDaftarKota(provinceId: string): Promise<ItemWilayah[]> {
  return ambilJsonWilayah(`/regencies/${encodeURIComponent(provinceId)}.json`);
}

export function ambilDaftarKecamatan(
  regencyId: string,
): Promise<ItemWilayah[]> {
  return ambilJsonWilayah(`/districts/${encodeURIComponent(regencyId)}.json`);
}

export function ambilDaftarKelurahan(
  districtId: string,
): Promise<ItemWilayah[]> {
  return ambilJsonWilayah(`/villages/${encodeURIComponent(districtId)}.json`);
}

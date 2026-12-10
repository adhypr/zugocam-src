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

const URL_KODEPOS_WILAYAH =
  "https://cdn.jsdelivr.net/gh/cahyadsn/wilayah_kodepos@main/json/wilayah_kodepos.json";

let cachePetaKodePosPromise: Promise<Record<string, string>> | null = null;

export function formatKodeKemendagri(idWilayah: string): string {
  const digits = idWilayah.replace(/[^0-9]/g, "");
  const parts: string[] = [];
  if (digits.length >= 2) parts.push(digits.slice(0, 2));
  if (digits.length >= 4) parts.push(digits.slice(2, 4));
  if (digits.length >= 6) parts.push(digits.slice(4, 6));
  if (digits.length > 6) parts.push(digits.slice(6));
  return parts.join(".");
}

export function ambilPetaKodePos(): Promise<Record<string, string>> {
  if (!cachePetaKodePosPromise) {
    cachePetaKodePosPromise = fetch(URL_KODEPOS_WILAYAH, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Gagal memuat referensi kode pos Indonesia.");
        }
        const data: unknown = await response.json();
        if (typeof data !== "object" || data === null || Array.isArray(data)) {
          return {};
        }
        return data as Record<string, string>;
      })
      .catch((error) => {
        cachePetaKodePosPromise = null;
        throw error;
      });
  }

  return cachePetaKodePosPromise;
}

export interface HasilKodePosWilayah {
  readonly primary: string | null;
  readonly options: string[];
}

export async function cariKodePosWilayah(
  districtId: string,
  villageId: string,
): Promise<HasilKodePosWilayah> {
  if (!districtId && !villageId) {
    return { primary: null, options: [] };
  }

  const peta = await ambilPetaKodePos();
  const villageCode = villageId ? formatKodeKemendagri(villageId) : "";
  const districtCode = districtId ? formatKodeKemendagri(districtId) : "";

  const exactMatch = villageCode ? peta[villageCode] ?? null : null;
  const optionSet = new Set<string>();

  if (exactMatch) {
    optionSet.add(exactMatch);
  }

  if (districtCode) {
    const prefix = `${districtCode}.`;
    for (const [kodeWilayah, kodePos] of Object.entries(peta)) {
      if (kodeWilayah.startsWith(prefix) && kodePos) {
        optionSet.add(kodePos);
      }
    }
  }

  const options = Array.from(optionSet).sort((a, b) => a.localeCompare(b));
  const primary = exactMatch ?? options[0] ?? null;

  return { primary, options };
}

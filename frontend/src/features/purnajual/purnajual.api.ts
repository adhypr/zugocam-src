import { apiClient, ApiError } from "@/lib/api-client";
import type {
  JenisLayanan,
  Pengajuan,
  PilihanBarang,
  AksiPurnajual,
  InputRegistrasiGaransi,
} from "./purnajual.types";
export type {
  JenisLayanan,
  Pengajuan,
  PilihanBarang,
  Lampiran,
} from "./purnajual.types";
import { validasiFoto } from "./purnajual.utils";
export { validasiFoto, tautanBukti } from "./purnajual.utils";

export function jalurLayanan(jenis: JenisLayanan, admin = false) {
  return `${admin ? "/admin" : ""}/${jenis === "garansi" ? "warranty-claims" : "returns"}`;
}
export async function daftarLayanan(
  jenis: JenisLayanan,
  admin: boolean,
  page: number,
) {
  const result = await apiClient.get<{
    data:
      | Pengajuan[]
      | { requests: Pengajuan[]; pagination: { totalPages: number } };
    meta?: { totalPages: number };
  }>(`${jalurLayanan(jenis, admin)}?page=${page}&limit=10`);
  return Array.isArray(result.data)
    ? { items: result.data, totalPages: result.meta?.totalPages ?? 0 }
    : {
        items: result.data.requests,
        totalPages: result.data.pagination.totalPages,
      };
}
export async function pilihanBarang(jenis: JenisLayanan) {
  const all: PilihanBarang[] = [];
  let page = 1,
    total = 1;
  do {
    const result = await apiClient
      .get<{
        data: PilihanBarang[];
        meta: { totalPages: number };
      }>(
        `${jalurLayanan(jenis)}/${jenis === "garansi" ? "eligible-units" : "eligible-items"}?page=${page}`,
      )
      .catch((error: unknown) => {
        if (
          jenis === "garansi" &&
          error instanceof ApiError &&
          error.status === 404
        ) {
          throw new Error(
            "Pilihan unit garansi belum tersedia. Hubungi admin toko untuk mengaktifkan layanan garansi.",
          );
        }
        throw error;
      });
    all.push(...result.data);
    total = result.meta.totalPages;
    page++;
  } while (page <= total);
  return all;
}
export function detailLayanan(
  jenis: JenisLayanan,
  admin: boolean,
  reference: string,
) {
  return apiClient.get<{ data: Pengajuan }>(
    `${jalurLayanan(jenis, admin)}/${encodeURIComponent(reference)}`,
  );
}
export function unggahFoto(jenis: JenisLayanan, reference: string, file: File) {
  validasiFoto([file]);
  const body = new FormData();
  body.append("file", file);
  return apiClient.post(
    `${jalurLayanan(jenis)}/${encodeURIComponent(reference)}/attachments`,
    body,
  );
}

export function buatPengajuan(jenis: JenisLayanan, body: unknown) {
  return apiClient.post<{ data: Pengajuan }>(jalurLayanan(jenis), body);
}
export function jalankanAksiPurnajual(
  jenis: JenisLayanan,
  admin: boolean,
  reference: string,
  input: AksiPurnajual,
) {
  const path = `${jalurLayanan(jenis, admin)}/${encodeURIComponent(reference)}/${input.suffix}`;
  return input.post
    ? apiClient.post(path, input.body)
    : apiClient.patch(path, input.body);
}
export async function ambilBarangRegistrasi() {
  const all: { id: string; label: string }[] = [];
  let page = 1,
    total = 1;
  do {
    const result = await apiClient.get<{
      data: { id: string; label: string }[];
      meta: { totalPages: number };
    }>(`/admin/warranty-units/eligible-items?page=${page}`);
    all.push(...result.data);
    total = result.meta.totalPages;
    page++;
  } while (page <= total);
  return all;
}
export function daftarkanUnitGaransi(input: InputRegistrasiGaransi) {
  return apiClient.post("/admin/warranty-units", input);
}

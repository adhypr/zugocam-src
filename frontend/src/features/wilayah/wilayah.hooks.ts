import { useQuery } from "@tanstack/react-query";

import {
  ambilDaftarKecamatan,
  ambilDaftarKelurahan,
  ambilDaftarKota,
  ambilDaftarProvinsi,
  cariKodePosWilayah,
} from "./wilayah.api";

const WAKTU_CACHE_WILAYAH_MS = 24 * 60 * 60 * 1000;

export const wilayahKeys = {
  all: ["wilayah"] as const,
  provinsi: () => [...wilayahKeys.all, "provinsi"] as const,
  kota: (provinceId: string) =>
    [...wilayahKeys.all, "kota", provinceId] as const,
  kecamatan: (regencyId: string) =>
    [...wilayahKeys.all, "kecamatan", regencyId] as const,
  kelurahan: (districtId: string) =>
    [...wilayahKeys.all, "kelurahan", districtId] as const,
  kodePos: (districtId: string, villageId: string) =>
    [...wilayahKeys.all, "kode-pos", districtId, villageId] as const,
};

export function useDaftarProvinsi(enabled = true) {
  return useQuery({
    queryKey: wilayahKeys.provinsi(),
    queryFn: ambilDaftarProvinsi,
    enabled,
    staleTime: WAKTU_CACHE_WILAYAH_MS,
    gcTime: WAKTU_CACHE_WILAYAH_MS,
    retry: 1,
  });
}

export function useDaftarKota(provinceId: string, enabled = true) {
  return useQuery({
    queryKey: wilayahKeys.kota(provinceId),
    queryFn: () => ambilDaftarKota(provinceId),
    enabled: enabled && provinceId.trim().length > 0,
    staleTime: WAKTU_CACHE_WILAYAH_MS,
    gcTime: WAKTU_CACHE_WILAYAH_MS,
    retry: 1,
  });
}

export function useDaftarKecamatan(regencyId: string, enabled = true) {
  return useQuery({
    queryKey: wilayahKeys.kecamatan(regencyId),
    queryFn: () => ambilDaftarKecamatan(regencyId),
    enabled: enabled && regencyId.trim().length > 0,
    staleTime: WAKTU_CACHE_WILAYAH_MS,
    gcTime: WAKTU_CACHE_WILAYAH_MS,
    retry: 1,
  });
}

export function useDaftarKelurahan(districtId: string, enabled = true) {
  return useQuery({
    queryKey: wilayahKeys.kelurahan(districtId),
    queryFn: () => ambilDaftarKelurahan(districtId),
    enabled: enabled && districtId.trim().length > 0,
    staleTime: WAKTU_CACHE_WILAYAH_MS,
    gcTime: WAKTU_CACHE_WILAYAH_MS,
    retry: 1,
  });
}

export function useKodePosWilayah(
  districtId: string,
  villageId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: wilayahKeys.kodePos(districtId, villageId),
    queryFn: () => cariKodePosWilayah(districtId, villageId),
    enabled: enabled && districtId.trim().length > 0,
    staleTime: WAKTU_CACHE_WILAYAH_MS,
    gcTime: WAKTU_CACHE_WILAYAH_MS,
    retry: 1,
  });
}

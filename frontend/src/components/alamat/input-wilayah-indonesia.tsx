"use client";

import { useBahasa } from "@/i18n/language.store";
import { T } from "@/i18n/text";

import { useEffect, useRef, useState } from "react";

import type { ItemWilayah } from "@/features/wilayah/wilayah.api";
import {
  useDaftarKecamatan,
  useDaftarKelurahan,
  useDaftarKota,
  useDaftarProvinsi,
  useKodePosWilayah,
} from "@/features/wilayah/wilayah.hooks";

export interface NilaiWilayahAlamat {
  province: string;
  city: string;
  district: string;
  village?: string;
  postalCode: string;
}

interface InputWilayahIndonesiaProps {
  readonly value: NilaiWilayahAlamat;
  readonly onChange: (next: NilaiWilayahAlamat) => void;
  readonly districtRequired?: boolean;
  readonly idPrefix?: string;
}

function normalisasiBanding(teks: string): string {
  return teks
    .trim()
    .toLowerCase()
    .replace(/^(provinsi|kota|kabupaten|kab\.?|kecamatan|kec\.?)\s+/i, "")
    .replace(/\s+/g, " ");
}

function cariItemCocok(
  daftar: readonly ItemWilayah[],
  nilai: string,
): ItemWilayah | undefined {
  const target = nilai.trim().toLowerCase();
  if (!target) return undefined;

  const persis = daftar.find((item) => item.name.toLowerCase() === target);
  if (persis) return persis;

  const normal = normalisasiBanding(target);
  return daftar.find((item) => normalisasiBanding(item.name) === normal);
}

const inputClass =
  "h-10 w-full rounded-none border border-[#D4D4D4] bg-white px-3 text-xs text-[#171717] focus:border-[#171717] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F4F5F7] disabled:text-[#737373]";

const labelClass = "mb-1 block text-[11px] font-bold text-[#525252]";

/**
 * Input alamat wilayah Indonesia bertingkat (Provinsi -> Kota/Kabupaten -> Kecamatan -> Desa/Kelurahan + Kode Pos)
 * menggunakan data API publik wilayah Indonesia dengan fallback input manual otomatis.
 */
export function InputWilayahIndonesia({
  value,
  onChange,
  districtRequired = true,
  idPrefix = "wilayah",
}: InputWilayahIndonesiaProps) {
  const { t } = useBahasa();
  const [modeManual, setModeManual] = useState(false);
  const [kodePosManual, setKodePosManual] = useState(false);

  const provinsiQuery = useDaftarProvinsi(!modeManual);
  const daftarProvinsi = provinsiQuery.data ?? [];
  const provinsiTerpilih = cariItemCocok(daftarProvinsi, value.province);
  const provinceId = provinsiTerpilih?.id ?? "";

  const kotaQuery = useDaftarKota(provinceId, !modeManual);
  const daftarKota = kotaQuery.data ?? [];
  const kotaTerpilih = cariItemCocok(daftarKota, value.city);
  const regencyId = kotaTerpilih?.id ?? "";

  const kecamatanQuery = useDaftarKecamatan(regencyId, !modeManual);
  const daftarKecamatan = kecamatanQuery.data ?? [];
  const kecamatanTerpilih = cariItemCocok(daftarKecamatan, value.district);
  const districtId = kecamatanTerpilih?.id ?? "";

  const kelurahanQuery = useDaftarKelurahan(districtId, !modeManual);
  const daftarKelurahan = kelurahanQuery.data ?? [];
  const kelurahanTerpilih = cariItemCocok(daftarKelurahan, value.village ?? "");
  const villageId = kelurahanTerpilih?.id ?? "";

  const kodePosQuery = useKodePosWilayah(districtId, villageId, !modeManual);
  const saranKodePos = kodePosQuery.data?.options ?? [];
  const kodePosUtama = kodePosQuery.data?.primary ?? null;
  const lastAutoPostalRef = useRef<string>("");
  const lastAutoDistrictRef = useRef<string>("");

  useEffect(() => {
    if (!districtId) {
      lastAutoDistrictRef.current = "";
      return;
    }
    if (modeManual || !kodePosUtama) return;
    if (lastAutoDistrictRef.current === districtId) return;

    lastAutoDistrictRef.current = districtId;
    const current = value.postalCode.trim();
    if (current === "" || current === lastAutoPostalRef.current) {
      lastAutoPostalRef.current = kodePosUtama;
      if (current !== kodePosUtama) {
        onChange({
          ...value,
          postalCode: kodePosUtama,
        });
      }
    }
  }, [districtId, kodePosUtama, modeManual, onChange, value]);

  const gagalMuatApi =
    !modeManual && provinsiQuery.isError && daftarProvinsi.length === 0;
  const pakaiInputManual = modeManual || gagalMuatApi;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#737373]">
          {gagalMuatApi ? (
            <T>
              {
                "Daftar wilayah otomatis sedang tidak tersedia, silakan ketik manual."
              }
            </T>
          ) : pakaiInputManual ? (
            <T>{"Mode input wilayah manual"}</T>
          ) : (
            <T>{"Pilih wilayah bertingkat (Kemendagri)"}</T>
          )}
        </span>

        {!gagalMuatApi && (
          <button
            type="button"
            onClick={() => setModeManual((prev) => !prev)}
            className="text-[11px] font-bold text-[#171717] underline underline-offset-2 hover:text-[#9A7D00]"
          >
            <T>{modeManual ? "Gunakan dropdown wilayah" : "Ketik manual"}</T>
          </button>
        )}
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {/* Provinsi */}
        <div>
          <label htmlFor={`${idPrefix}-provinsi`} className={labelClass}>
            <T>{"Provinsi "}</T>
            <span className="text-red-500">*</span>
          </label>
          {pakaiInputManual ? (
            <input
              id={`${idPrefix}-provinsi`}
              type="text"
              value={value.province}
              onChange={(event) =>
                onChange({ ...value, province: event.target.value })
              }
              placeholder={t("Contoh: Bali")}
              className={inputClass}
            />
          ) : (
            <select
              id={`${idPrefix}-provinsi`}
              value={provinsiTerpilih?.id ?? ""}
              disabled={provinsiQuery.isLoading}
              onChange={(event) => {
                const terpilih = daftarProvinsi.find(
                  (item) => item.id === event.target.value,
                );
                onChange({
                  ...value,
                  province: terpilih?.name ?? "",
                  city: "",
                  district: "",
                  village: "",
                });
              }}
              className={inputClass}
            >
              <option value="">
                {provinsiQuery.isLoading
                  ? t("Memuat provinsi...")
                  : value.province && !provinsiTerpilih
                    ? value.province
                    : t("Pilih Provinsi")}
              </option>
              {daftarProvinsi.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Kota / Kabupaten */}
        <div>
          <label htmlFor={`${idPrefix}-kota`} className={labelClass}>
            <T>{"Kota / Kabupaten "}</T>
            <span className="text-red-500">*</span>
          </label>
          {pakaiInputManual ? (
            <input
              id={`${idPrefix}-kota`}
              type="text"
              value={value.city}
              onChange={(event) =>
                onChange({ ...value, city: event.target.value })
              }
              placeholder={t("Contoh: Kota Denpasar")}
              className={inputClass}
            />
          ) : (
            <select
              id={`${idPrefix}-kota`}
              value={kotaTerpilih?.id ?? ""}
              disabled={!provinceId || kotaQuery.isLoading}
              onChange={(event) => {
                const terpilih = daftarKota.find(
                  (item) => item.id === event.target.value,
                );
                onChange({
                  ...value,
                  city: terpilih?.name ?? "",
                  district: "",
                  village: "",
                });
              }}
              className={inputClass}
            >
              <option value="">
                {kotaQuery.isLoading
                  ? t("Memuat kota/kabupaten...")
                  : !provinceId
                    ? t("Pilih provinsi terlebih dahulu")
                    : value.city && !kotaTerpilih
                      ? value.city
                      : t("Pilih Kota / Kabupaten")}
              </option>
              {daftarKota.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Kecamatan */}
        <div>
          <label htmlFor={`${idPrefix}-kecamatan`} className={labelClass}>
            <T>{"Kecamatan "}</T>
            {districtRequired && <span className="text-red-500">*</span>}
          </label>
          {pakaiInputManual ? (
            <input
              id={`${idPrefix}-kecamatan`}
              type="text"
              value={value.district}
              onChange={(event) =>
                onChange({ ...value, district: event.target.value })
              }
              placeholder={t("Contoh: Denpasar Selatan")}
              className={inputClass}
            />
          ) : (
            <select
              id={`${idPrefix}-kecamatan`}
              value={kecamatanTerpilih?.id ?? ""}
              disabled={!regencyId || kecamatanQuery.isLoading}
              onChange={(event) => {
                const terpilih = daftarKecamatan.find(
                  (item) => item.id === event.target.value,
                );
                onChange({
                  ...value,
                  district: terpilih?.name ?? "",
                  village: "",
                });
              }}
              className={inputClass}
            >
              <option value="">
                {kecamatanQuery.isLoading
                  ? t("Memuat kecamatan...")
                  : !regencyId
                    ? t("Pilih kota/kabupaten dahulu")
                    : value.district && !kecamatanTerpilih
                      ? value.district
                      : t("Pilih Kecamatan")}
              </option>
              {daftarKecamatan.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Desa / Kelurahan */}
        <div>
          <label htmlFor={`${idPrefix}-kelurahan`} className={labelClass}>
            <T>{"Desa / Kelurahan (Opsional)"}</T>
          </label>
          {pakaiInputManual ? (
            <input
              id={`${idPrefix}-kelurahan`}
              type="text"
              value={value.village ?? ""}
              onChange={(event) =>
                onChange({ ...value, village: event.target.value })
              }
              placeholder={t("Contoh: Sesetan")}
              className={inputClass}
            />
          ) : (
            <select
              id={`${idPrefix}-kelurahan`}
              value={kelurahanTerpilih?.id ?? ""}
              disabled={!districtId || kelurahanQuery.isLoading}
              onChange={(event) => {
                const terpilih = daftarKelurahan.find(
                  (item) => item.id === event.target.value,
                );
                onChange({
                  ...value,
                  village: terpilih?.name ?? "",
                });
              }}
              className={inputClass}
            >
              <option value="">
                {kelurahanQuery.isLoading
                  ? t("Memuat desa/kelurahan...")
                  : !districtId
                    ? t("Pilih kecamatan dahulu")
                    : value.village && !kelurahanTerpilih
                      ? value.village
                      : t("Pilih Desa / Kelurahan")}
              </option>
              {daftarKelurahan.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Kode Pos */}
      <div>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-kodepos`}
            className="block text-[11px] font-bold text-[#525252]"
          >
            <T>{"Kode Pos "}</T>
            <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            {kodePosQuery.isLoading && !pakaiInputManual && (
              <span className="text-[10px] font-medium text-[#737373]">
                <T>{"Mencari kode pos..."}</T>
              </span>
            )}
            {!pakaiInputManual && kodePosManual && saranKodePos.length > 0 && (
              <button
                type="button"
                onClick={() => setKodePosManual(false)}
                className="text-[10px] font-bold text-[#171717] underline hover:text-[#525252]"
              >
                <T>{"Pilih dari daftar"}</T>
              </button>
            )}
          </div>
        </div>

        {pakaiInputManual || kodePosManual || (districtId && !kodePosQuery.isLoading && saranKodePos.length === 0) ? (
          <input
            id={`${idPrefix}-kodepos`}
            type="text"
            inputMode="numeric"
            maxLength={10}
            value={value.postalCode}
            onChange={(event) => {
              lastAutoPostalRef.current = "";
              onChange({
                ...value,
                postalCode: event.target.value.replace(/[^0-9]/g, ""),
              });
            }}
            placeholder={t("Contoh: 80227")}
            className={inputClass}
          />
        ) : (
          <select
            id={`${idPrefix}-kodepos`}
            value={
              saranKodePos.includes(value.postalCode.trim())
                ? value.postalCode.trim()
                : value.postalCode.trim()
                  ? "__CUSTOM__"
                  : ""
            }
            disabled={!districtId || kodePosQuery.isLoading}
            onChange={(event) => {
              const dipilih = event.target.value;
              if (dipilih === "__MANUAL__") {
                setKodePosManual(true);
                return;
              }
              if (dipilih === "__CUSTOM__") {
                return;
              }
              lastAutoPostalRef.current = "";
              onChange({
                ...value,
                postalCode: dipilih,
              });
            }}
            className={inputClass}
          >
            <option value="">
              {kodePosQuery.isLoading
                ? t("Mencari kode pos...")
                : !districtId
                  ? t("Pilih kecamatan dahulu")
                  : t("Pilih Kode Pos")}
            </option>
            {value.postalCode.trim() &&
              !saranKodePos.includes(value.postalCode.trim()) && (
                <option value="__CUSTOM__">{value.postalCode.trim()}</option>
              )}
            {saranKodePos.map((kode) => (
              <option key={kode} value={kode}>
                {kode}
              </option>
            ))}
            <option value="__MANUAL__">{t("Ketik kode pos manual...")}</option>
          </select>
        )}
      </div>
    </div>
  );
}

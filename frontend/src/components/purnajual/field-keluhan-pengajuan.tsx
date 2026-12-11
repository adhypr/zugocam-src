"use client";

import type { JenisLayanan } from "@/features/purnajual/purnajual.types";
import type { ModelPengajuanPurnajual } from "@/features/purnajual/use-pengajuan-purnajual";
import { inputClass } from "./purnajual.styles";

export function FieldKeluhanPengajuan({
  jenis,
  model,
}: {
  readonly jenis: JenisLayanan;
  readonly model: ModelPengajuanPurnajual;
}) {
  const {
    barang,
    subject,
    setSubject,
    category,
    setCategory,
    quantity,
    setQuantity,
    reason,
    setReason,
    requestType,
    setRequestType,
    eligible,
  } = model;
  return (
    <>
      {jenis === "garansi" ? (
        <>
          <label className="block text-xs font-bold">
            Subjek keluhan
            <input
              required
              minLength={3}
              maxLength={191}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-xs font-bold">
            Kategori masalah
            <input
              required
              minLength={2}
              maxLength={100}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
          </label>
        </>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-bold">
            Jenis pengajuan
            <select
              className={inputClass}
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
            >
              <option value="RETURN_AND_REFUND">Retur barang & refund</option>
              <option value="REFUND_ONLY">
                Refund tanpa retur (ditinjau admin)
              </option>
            </select>
          </label>
          <label className="text-xs font-bold">
            Alasan
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={inputClass}
            >
              {Object.entries({
                DAMAGED: "Rusak saat diterima",
                DEFECTIVE: "Produk bermasalah",
                WRONG_ITEM: "Barang tidak sesuai",
                INCOMPLETE_ORDER: "Pesanan tidak lengkap",
                NOT_AS_DESCRIBED: "Tidak sesuai deskripsi",
                OTHER: "Lainnya",
              }).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold">
            Jumlah barang
            <input
              type="number"
              required
              min={1}
              max={Math.min(
                100,
                eligible.data?.find((v) => v.id === barang)?.quantity ?? 1,
              )}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className={inputClass}
            />
          </label>
        </div>
      )}
    </>
  );
}

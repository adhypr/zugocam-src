"use client";

import type {
  Pengajuan,
  JenisLayanan,
} from "@/features/purnajual/purnajual.types";
import type { ModelDetailPurnajual } from "@/features/purnajual/use-detail-purnajual";
import {
  transisi,
  statusLabel,
} from "@/features/purnajual/purnajual.constants";
import { PemeriksaanRetur } from "./pemeriksaan-retur";
import { inputClass, buttonClass } from "./purnajual.styles";

export function TindakanAdminPurnajual({
  record,
  jenis,
  admin,
  model,
}: {
  readonly record: Pengajuan;
  readonly jenis: JenisLayanan;
  readonly admin: boolean;
  readonly model: ModelDetailPurnajual;
}) {
  const {
    note,
    setNote,
    resolution,
    setResolution,
    receipt,
    setReceipt,
    action,
    pending,
    change,
  } = model;
  return (
    <>
      {admin && (
        <fieldset disabled={pending} className="space-y-3 border-t pt-4">
          <label className="block text-xs font-bold">
            Catatan / alasan keputusan
            <textarea
              maxLength={jenis === "garansi" ? 5000 : 2000}
              className={inputClass}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          {jenis === "garansi" && (
            <label className="block text-xs font-bold">
              Hasil penyelesaian
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className={inputClass}
              >
                <option value="REPAIRED">Diperbaiki</option>
                <option value="REPLACED">Diganti</option>
                <option value="NO_DEFECT_FOUND">
                  Tidak ditemukan kerusakan
                </option>
                <option value="OTHER">Lainnya</option>
              </select>
            </label>
          )}
          <div className="flex flex-wrap gap-2">
            {(jenis === "garansi"
              ? (transisi[record.status] ?? [])
              : ["SUBMITTED", "UNDER_REVIEW"].includes(record.status)
                ? record.status === "SUBMITTED"
                  ? ["UNDER_REVIEW", "APPROVED", "REJECTED"]
                  : ["APPROVED", "REJECTED"]
                : []
            ).map((status) => (
              <button
                type="button"
                key={status}
                onClick={() => change(status)}
                className={buttonClass}
              >
                {statusLabel[status]}
              </button>
            ))}
          </div>
          {jenis === "refund" && record.status === "WAITING_FOR_ITEM" && (
            <button
              type="button"
              className={buttonClass}
              onClick={() =>
                action.mutate({ suffix: "receive", post: true, body: {} })
              }
            >
              Konfirmasi Barang Diterima
            </button>
          )}
          {jenis === "refund" && record.status === "ITEM_RECEIVED" && (
            <PemeriksaanRetur
              record={record}
              busy={pending}
              onSubmit={(items) =>
                action.mutate({ suffix: "inspection", body: { items } })
              }
            />
          )}
          {jenis === "refund" &&
            ["REFUND_PROCESSING", "REFUND_FAILED"].includes(record.status) && (
              <div className="space-y-3 border p-4">
                <p className="text-sm">
                  Proses pengembalian dana melalui dashboard penyedia pembayaran
                  terlebih dahulu. Tombol ini hanya mencatat hasil transfer,
                  bukan mengirim uang.
                </p>
                <label className="block text-xs font-bold">
                  Referensi refund / transaksi
                  <input
                    value={receipt}
                    onChange={(e) => setReceipt(e.target.value)}
                    maxLength={191}
                    className={inputClass}
                  />
                </label>
                <button
                  type="button"
                  disabled={
                    !receipt.trim() || record.status === "REFUND_FAILED"
                  }
                  className={buttonClass}
                  onClick={() =>
                    action.mutate({
                      suffix: "refund",
                      body: {
                        status: "SUCCEEDED",
                        providerReference: receipt.trim(),
                      },
                    })
                  }
                >
                  Catat Dana Sudah Dikembalikan
                </button>
              </div>
            )}
        </fieldset>
      )}
    </>
  );
}

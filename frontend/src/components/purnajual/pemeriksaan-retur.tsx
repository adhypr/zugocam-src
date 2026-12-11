"use client";

import { useState } from "react";
import type { Pengajuan } from "@/features/purnajual/purnajual.types";
import { inputClass, buttonClass } from "./purnajual.styles";

export function PemeriksaanRetur({
  record,
  busy,
  onSubmit,
}: {
  readonly record: Pengajuan;
  readonly busy: boolean;
  readonly onSubmit: (
    items: {
      returnRequestItemId: string;
      receivedQuantity: number;
      restockQuantity: number;
      damagedQuantity: number;
      condition: string;
    }[],
  ) => void;
}) {
  const [values, setValues] = useState<
    Record<
      string,
      { received: number; restock: number; damaged: number; condition: string }
    >
  >({});
  return (
    <form
      className="space-y-3 border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(
          (record.items ?? []).map((item) => {
            const v = values[item.id] ?? {
              received: item.requestedQuantity,
              restock: 0,
              damaged: 0,
              condition: "UNSELLABLE",
            };
            return {
              returnRequestItemId: item.id,
              receivedQuantity: v.received,
              restockQuantity: v.restock,
              damagedQuantity: v.damaged,
              condition: v.condition,
            };
          }),
        );
      }}
    >
      <p className="text-sm font-bold">Hasil Pemeriksaan Barang</p>
      {record.items?.map((item) => {
        const v = values[item.id] ?? {
          received: item.requestedQuantity,
          restock: 0,
          damaged: 0,
          condition: "UNSELLABLE",
        };
        return (
          <fieldset
            key={item.id}
            disabled={busy}
            className="grid gap-2 sm:grid-cols-4"
          >
            <legend className="mb-2 text-xs">
              {item.product.name} · Diajukan {item.requestedQuantity}
            </legend>
            {(["received", "restock", "damaged"] as const).map((field) => (
              <label className="text-xs" key={field}>
                {field === "received"
                  ? "Diterima"
                  : field === "restock"
                    ? "Layak masuk stok"
                    : "Rusak"}
                <input
                  required
                  type="number"
                  min={0}
                  max={item.requestedQuantity}
                  value={v[field]}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [item.id]: { ...v, [field]: Number(e.target.value) },
                    }))
                  }
                  className={inputClass}
                />
              </label>
            ))}
            <label className="text-xs">
              Kondisi
              <select
                value={v.condition}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [item.id]: { ...v, condition: e.target.value },
                  }))
                }
                className={inputClass}
              >
                {Object.entries({
                  SEALED: "Tersegel",
                  GOOD: "Baik",
                  DAMAGED: "Rusak",
                  DEFECTIVE: "Cacat",
                  INCOMPLETE: "Tidak lengkap",
                  UNSELLABLE: "Tidak layak jual",
                }).map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </fieldset>
        );
      })}
      <button disabled={busy} type="submit" className={buttonClass}>
        Simpan Hasil Pemeriksaan
      </button>
    </form>
  );
}

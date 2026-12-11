"use client";

import type { JenisLayanan } from "@/features/purnajual/purnajual.types";
import type { ModelDetailPurnajual } from "@/features/purnajual/use-detail-purnajual";
import { inputClass, buttonClass } from "./purnajual.styles";

export function FormResiPurnajual({
  jenis,
  admin,
  model,
}: {
  readonly jenis: JenisLayanan;
  readonly admin: boolean;
  readonly model: ModelDetailPurnajual;
}) {
  const {
    courier,
    setCourier,
    tracking,
    setTracking,
    action,
    pending,
    canShipping,
  } = model;
  return (
    <>
      {canShipping && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            action.mutate({
              suffix: "shipping",
              body:
                jenis === "refund" && !admin
                  ? { returnCourier: courier, returnTrackingNumber: tracking }
                  : { courier, trackingNumber: tracking },
            });
          }}
          className="grid gap-3 border-t pt-4 sm:grid-cols-3"
        >
          <label className="text-xs font-bold">
            Kurir
            <input
              required
              minLength={2}
              maxLength={100}
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="text-xs font-bold">
            Nomor resi
            <input
              required
              minLength={3}
              maxLength={191}
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              className={inputClass}
            />
          </label>
          <button disabled={pending} className={buttonClass} type="submit">
            Simpan Resi
          </button>
        </form>
      )}
    </>
  );
}

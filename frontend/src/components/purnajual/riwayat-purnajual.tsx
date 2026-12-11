import type { Pengajuan } from "@/features/purnajual/purnajual.types";
import { statusLabel } from "@/features/purnajual/purnajual.constants";

export function RiwayatPurnajual({ record }: { readonly record: Pengajuan }) {
  return (
    <>
      {record.histories && (
        <ul className="space-y-2 border-t pt-3 text-xs">
          {record.histories.map((h) => (
            <li key={h.id}>
              {statusLabel[h.toStatus] ?? h.toStatus} — {h.note}
            </li>
          ))}
        </ul>
      )}
      {record.refunds?.map((r) => (
        <p key={r.id} className="text-xs">
          Refund: {statusLabel[r.status] ?? r.status} · Rp
          {Number(r.amount).toLocaleString("id-ID")} ·{" "}
          {r.providerReference ?? r.failureReason ?? ""}
        </p>
      ))}
    </>
  );
}

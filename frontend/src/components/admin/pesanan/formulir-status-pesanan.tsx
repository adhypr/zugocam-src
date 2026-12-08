"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Save } from "lucide-react";

import type { StatusPesananAdmin } from "./tabel-pesanan";

// Daftar status yang didukung oleh PATCH /admin/orders/:orderNumber/status backend.
const PILIHAN_STATUS: ReadonlyArray<{
  readonly value: StatusPesananAdmin;
  readonly label: string;
}> = [
  { value: "PENDING", label: "Menunggu Pembayaran (PENDING)" },
  { value: "PROCESSING", label: "Diproses (PROCESSING)" },
  { value: "SHIPPED", label: "Dikirim (SHIPPED)" },
  { value: "COMPLETED", label: "Selesai (COMPLETED)" },
  { value: "CANCELLED", label: "Dibatalkan (CANCELLED)" },
];

interface FormulirStatusPesananProps {
  readonly orderNumber: string;
  readonly currentStatus: StatusPesananAdmin;
  readonly isSubmitting?: boolean;
  readonly onSubmit: (status: StatusPesananAdmin) => Promise<void> | void;
  readonly onCancel: () => void;
}

export function FormulirStatusPesanan({
  orderNumber,
  currentStatus,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: FormulirStatusPesananProps) {
  const [status, setStatus] = useState<StatusPesananAdmin>(currentStatus);

  useEffect(() => {
    setStatus(currentStatus);
  }, [currentStatus, orderNumber]);

  async function simpan(): Promise<void> {
    if (status === currentStatus) {
      onCancel();
      return;
    }

    await onSubmit(status);
  }

  return (
    <div className="rounded-none border-2 border-[#171717] bg-white shadow-[6px_6px_0px_0px_#171717]">
      <div className="border-b border-[#171717] bg-[#171717] px-5 py-4 text-white">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD400]">
          UPDATE STATUS PESANAN
        </p>
        <h2 className="mt-0.5 font-mono text-base font-black">
          #{orderNumber}
        </h2>
      </div>

      <div className="space-y-4 p-5">
        <p className="text-xs leading-5 text-[#525252]">
          Ubah status pesanan sesuai proses pengemasan, pengiriman, atau
          penyelesaian transaksi.
        </p>

        <label className="block space-y-1.5">
          <span className="text-xs font-black uppercase text-[#171717]">
            Status Baru
          </span>

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as StatusPesananAdmin)
            }
            className="h-10 w-full rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
          >
            {PILIHAN_STATUS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="h-10 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F4F5F7] disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void simpan()}
            className="inline-flex h-10 items-center gap-2 rounded-none border border-[#171717] bg-[#FFD400] px-5 text-xs font-black uppercase text-[#171717] transition hover:bg-[#E5BE00] disabled:opacity-50"
          >
            {isSubmitting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            <span>Simpan Status</span>
          </button>
        </div>
      </div>
    </div>
  );
}

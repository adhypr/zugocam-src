"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  Save,
  Truck,
} from "lucide-react";

import type { StatusPesananAdmin } from "./tabel-pesanan";

export interface DataResiPengiriman {
  readonly courier: string;
  readonly trackingNumber: string;
}

interface OpsiTransisi {
  readonly value: StatusPesananAdmin;
  readonly label: string;
  readonly deskripsi: string;
}

const DAFTAR_KURIR = [
  "JNE",
  "J&T Express",
  "SiCepat",
  "Anteraja",
  "POS Indonesia",
  "TIKI",
  "Grab / GoSend Instan",
] as const;

function ambilOpsiTransisi(currentStatus: StatusPesananAdmin): OpsiTransisi[] {
  switch (currentStatus) {
    case "PENDING":
    case "PENDING_PAYMENT":
      return [
        {
          value: "CANCELLED",
          label: "Batalkan Pesanan (CANCELLED)",
          deskripsi:
            "Batalkan pesanan yang belum dibayar atau sudah melewati batas waktu.",
        },
      ];

    case "PAID":
    case "PROCESSING":
    case "READY_TO_SHIP":
      return [
        {
          value: "SHIPPED",
          label: "Kirim Pesanan & Input Resi (SHIPPED)",
          deskripsi:
            "Tandai pesanan telah diserahkan ke kurir beserta nomor resi pengiriman.",
        },
      ];

    case "SHIPPED":
      return [
        {
          value: "COMPLETED",
          label: "Selesaikan Pesanan (COMPLETED)",
          deskripsi:
            "Konfirmasi paket sudah sampai di pelanggan. Mengaktifkan form rating/ulasan pembeli.",
        },
      ];

    default:
      return [];
  }
}

interface FormulirStatusPesananProps {
  readonly orderNumber: string;
  readonly currentStatus: StatusPesananAdmin;
  readonly resiTersimpan?: DataResiPengiriman | undefined;
  readonly isSubmitting?: boolean;
  readonly onSubmit: (
    status: StatusPesananAdmin,
    resi?: DataResiPengiriman,
  ) => Promise<void> | void;
  readonly onCancel: () => void;
}

export function FormulirStatusPesanan({
  orderNumber,
  currentStatus,
  resiTersimpan,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: FormulirStatusPesananProps) {
  const opsiTransisi = ambilOpsiTransisi(currentStatus);
  const defaultStatus = opsiTransisi[0]?.value ?? currentStatus;

  const [status, setStatus] = useState<StatusPesananAdmin>(defaultStatus);
  const [kurir, setKurir] = useState(resiTersimpan?.courier ?? "JNE");
  const [nomorResi, setNomorResi] = useState(
    resiTersimpan?.trackingNumber ?? "",
  );
  const [errorForm, setErrorForm] = useState<string | null>(null);

  useEffect(() => {
    const opsi = ambilOpsiTransisi(currentStatus);
    setStatus(opsi[0]?.value ?? currentStatus);
    setKurir(resiTersimpan?.courier ?? "JNE");
    setNomorResi(resiTersimpan?.trackingNumber ?? "");
    setErrorForm(null);
  }, [currentStatus, orderNumber, resiTersimpan]);

  const belumBayar =
    currentStatus === "PENDING" || currentStatus === "PENDING_PAYMENT";
  const statusFinal = opsiTransisi.length === 0;
  const butuhInputResi = status === "SHIPPED";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    setErrorForm(null);

    if (statusFinal || status === currentStatus) {
      onCancel();
      return;
    }

    if (butuhInputResi) {
      const resiBersih = nomorResi.trim();
      if (resiBersih.length < 4) {
        setErrorForm("Nomor resi wajib diisi minimal 4 karakter.");
        return;
      }

      await onSubmit(status, {
        courier: kurir,
        trackingNumber: resiBersih.toUpperCase(),
      });
      return;
    }

    await onSubmit(status);
  }

  return (
    <div className="rounded-none border-2 border-[#171717] bg-white shadow-[6px_6px_0px_0px_#171717]">
      <div className="border-b border-[#171717] bg-[#171717] px-5 py-4 text-white">
        <p className="text-[10px] font-black uppercase tracking-widest text-[#FFD400]">
          PROSES STATUS PESANAN
        </p>
        <h2 className="mt-0.5 font-mono text-base font-black">
          #{orderNumber}
        </h2>
      </div>

      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="space-y-4 p-5"
      >
        {belumBayar ? (
          <div className="flex items-start gap-2.5 rounded-none border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-black uppercase">Pesanan Belum Dibayar</p>
              <p className="mt-1 leading-relaxed">
                Admin tidak dapat memproses atau mengirim pesanan yang belum
                dibayar. Pesanan hanya dapat dibatalkan apabila pelanggan batal
                atau melewati batas waktu pembayaran.
              </p>
            </div>
          </div>
        ) : null}

        {statusFinal ? (
          <div className="flex items-start gap-2.5 rounded-none border border-[#171717] bg-[#F9FAFB] p-4 text-xs text-[#171717]">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-black uppercase">Status Sudah Final</p>
              <p className="mt-1 leading-relaxed text-[#525252]">
                Pesanan dengan status{" "}
                <strong className="text-[#171717]">{currentStatus}</strong>{" "}
                sudah tuntas dan tidak dapat diubah lagi.
              </p>
            </div>
          </div>
        ) : (
          <>
            <label className="block space-y-1.5">
              <span className="text-xs font-black uppercase text-[#171717]">
                Langkah Selanjutnya
              </span>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as StatusPesananAdmin)
                }
                className="h-10 w-full rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
              >
                {opsiTransisi.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>

              <p className="text-[11px] leading-relaxed text-[#525252]">
                {opsiTransisi.find((item) => item.value === status)?.deskripsi}
              </p>
            </label>

            {/* Input Resi & Kurir saat mengubah ke SHIPPED */}
            {butuhInputResi ? (
              <div className="space-y-3 rounded-none border border-[#171717] bg-[#FFFBEB]/60 p-4">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-[#171717]">
                  <Truck className="size-4" />
                  <span>Detail Pengiriman &amp; Resi</span>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-bold uppercase text-[#525252]">
                    Kurir Ekspedisi
                  </span>
                  <select
                    value={kurir}
                    onChange={(event) => setKurir(event.target.value)}
                    className="h-9 w-full rounded-none border border-[#171717] bg-white px-3 text-xs font-bold text-[#171717] focus:outline-none"
                  >
                    {DAFTAR_KURIR.map((opsiKurir) => (
                      <option key={opsiKurir} value={opsiKurir}>
                        {opsiKurir}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-bold uppercase text-[#525252]">
                    Nomor Resi Pengiriman{" "}
                    <span className="text-red-600">*</span>
                  </span>
                  <input
                    type="text"
                    value={nomorResi}
                    onChange={(event) => setNomorResi(event.target.value)}
                    placeholder="Contoh: JNE0192837465ID"
                    className="h-9 w-full rounded-none border border-[#171717] bg-white px-3 font-mono text-xs font-bold uppercase text-[#171717] placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#FFD400]"
                  />
                </label>
              </div>
            ) : null}
          </>
        )}

        {errorForm ? (
          <div
            role="alert"
            className="rounded-none border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
          >
            {errorForm}
          </div>
        ) : null}

        <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="h-10 rounded-none border border-[#171717] bg-white px-4 text-xs font-bold uppercase text-[#171717] transition hover:bg-[#F4F5F7] disabled:opacity-50"
          >
            {statusFinal ? "Tutup" : "Batal"}
          </button>

          {!statusFinal ? (
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex h-10 items-center gap-2 rounded-none border border-[#171717] px-5 text-xs font-black uppercase transition disabled:opacity-50 ${
                status === "CANCELLED"
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-[#FFD400] text-[#171717] hover:bg-[#E5BE00]"
              }`}
            >
              {isSubmitting ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              <span>
                {status === "CANCELLED"
                  ? "Batalkan Pesanan"
                  : status === "SHIPPED"
                    ? "Kirim & Simpan Resi"
                    : "Selesaikan Pesanan"}
              </span>
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}

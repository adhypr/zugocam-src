"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Save } from "lucide-react";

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

function petakanLabelKurir(kodeAtauNama: string): string {
  const normal = kodeAtauNama.trim().toLowerCase();
  if (!normal) return "JNE";
  if (normal === "jne") return "JNE";
  if (normal === "jnt" || normal === "j&t") return "J&T Express";
  if (normal === "sicepat") return "SiCepat";
  if (normal === "anteraja") return "Anteraja";
  if (normal === "pos") return "POS Indonesia";
  if (normal === "tiki") return "TIKI";
  if (normal === "grab" || normal === "gosend") return "Grab / GoSend Instan";
  return kodeAtauNama.trim();
}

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
  readonly defaultShippingCourier?: string | null;
  readonly defaultShippingCourierName?: string | null;
  readonly defaultShippingService?: string | null;
  readonly defaultShippingServiceName?: string | null;
  readonly biteshipReady?: boolean;
  readonly shipmentIdBiteship?: string | null;
  readonly hasBiteshipTracking?: boolean;
  readonly isSubmitting?: boolean;
  readonly isBookingBiteship?: boolean;
  readonly isRefreshingTracking?: boolean;
  readonly onSubmit: (
    status: StatusPesananAdmin,
    resi?: DataResiPengiriman,
  ) => Promise<void> | void;
  readonly onBookBiteship?: (
    courierCompany: string,
    courierType: string,
  ) => Promise<void> | void;
  readonly onRefreshTracking?: (shippingId: string) => Promise<void> | void;
  readonly onCancel: () => void;
}

export function FormulirStatusPesanan({
  orderNumber,
  currentStatus,
  resiTersimpan,
  defaultShippingCourier = null,
  defaultShippingCourierName = null,
  defaultShippingService = null,
  defaultShippingServiceName = null,
  biteshipReady = false,
  shipmentIdBiteship = null,
  hasBiteshipTracking = false,
  isSubmitting = false,
  isBookingBiteship = false,
  isRefreshingTracking = false,
  onSubmit,
  onBookBiteship,
  onRefreshTracking,
  onCancel,
}: FormulirStatusPesananProps) {
  const opsiTransisi = ambilOpsiTransisi(currentStatus);
  const defaultStatus = opsiTransisi[0]?.value ?? currentStatus;
  const kurirTerkunci = Boolean(
    defaultShippingCourier?.trim() || defaultShippingCourierName?.trim(),
  );
  const labelKurirTerpilih =
    defaultShippingCourierName?.trim() ||
    (defaultShippingCourier ? petakanLabelKurir(defaultShippingCourier) : "");
  const labelLayananTerpilih =
    defaultShippingServiceName?.trim() || defaultShippingService?.trim() || "";

  const [status, setStatus] = useState<StatusPesananAdmin>(defaultStatus);
  const [kurir, setKurir] = useState(
    kurirTerkunci ? labelKurirTerpilih : (resiTersimpan?.courier ?? "JNE"),
  );
  const [nomorResi, setNomorResi] = useState(
    resiTersimpan?.trackingNumber ?? "",
  );
  const [biteshipKurir, setBiteshipKurir] = useState(
    defaultShippingCourier?.trim().toLowerCase() || "jne",
  );
  const [biteshipLayanan, setBiteshipLayanan] = useState(
    defaultShippingService?.trim().toLowerCase() || "reg",
  );
  const [errorForm, setErrorForm] = useState<string | null>(null);

  useEffect(() => {
    const opsi = ambilOpsiTransisi(currentStatus);
    setStatus(opsi[0]?.value ?? currentStatus);
    setKurir(
      kurirTerkunci ? labelKurirTerpilih : (resiTersimpan?.courier ?? "JNE"),
    );
    setNomorResi(resiTersimpan?.trackingNumber ?? "");
    setBiteshipKurir(defaultShippingCourier?.trim().toLowerCase() || "jne");
    setBiteshipLayanan(defaultShippingService?.trim().toLowerCase() || "reg");
    setErrorForm(null);
  }, [
    currentStatus,
    defaultShippingCourier,
    defaultShippingService,
    kurirTerkunci,
    labelKurirTerpilih,
    orderNumber,
    resiTersimpan,
  ]);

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
            <IkonZugocam nama="pembayaranMenunggu" ukuran={48} />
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
            <IkonZugocam
              nama={
                currentStatus === "CANCELLED" || currentStatus === "EXPIRED"
                  ? "pembayaranGagal"
                  : "pesananDiterima"
              }
              ukuran={48}
            />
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
                  <IkonZugocam nama="pengiriman" ukuran={48} />
                  <span>Detail Pengiriman &amp; Resi</span>
                </div>

                {kurirTerkunci ? (
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase text-[#525252]">
                      Kurir Pilihan Pelanggan
                    </span>
                    <div className="flex h-9 items-center justify-between rounded-none border border-[#171717] bg-[#F4F5F7] px-3 text-xs font-black text-[#171717]">
                      <span>
                        {labelKurirTerpilih}
                        {labelLayananTerpilih
                          ? ` — ${labelLayananTerpilih}`
                          : ""}
                      </span>
                      <span className="border border-[#171717]/30 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#525252]">
                        Terkunci
                      </span>
                    </div>
                  </div>
                ) : (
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
                )}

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

                {biteshipReady &&
                  currentStatus === "PROCESSING" &&
                  onBookBiteship && (
                    <div className="space-y-2.5 border-t border-dashed border-[#171717]/25 pt-3">
                      <p className="text-[11px] font-black uppercase text-[#171717]">
                        Atau Booking Kurir Otomatis via Biteship
                      </p>
                      {!kurirTerkunci ? (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={biteshipKurir}
                            onChange={(event) =>
                              setBiteshipKurir(event.target.value)
                            }
                            placeholder="Kurir (jne/jnt)"
                            className="h-8 rounded-none border border-[#171717] bg-white px-2.5 text-xs font-bold lowercase text-[#171717]"
                          />
                          <input
                            type="text"
                            value={biteshipLayanan}
                            onChange={(event) =>
                              setBiteshipLayanan(event.target.value)
                            }
                            placeholder="Layanan (reg/ez)"
                            className="h-8 rounded-none border border-[#171717] bg-white px-2.5 text-xs font-bold lowercase text-[#171717]"
                          />
                        </div>
                      ) : (
                        <p className="text-[11px] text-[#525252]">
                          Menggunakan kurir{" "}
                          <strong className="lowercase text-[#171717]">
                            {biteshipKurir} / {biteshipLayanan}
                          </strong>{" "}
                          sesuai pesanan pelanggan.
                        </p>
                      )}
                      <button
                        type="button"
                        disabled={isBookingBiteship || isSubmitting}
                        onClick={() =>
                          void onBookBiteship(biteshipKurir, biteshipLayanan)
                        }
                        className="inline-flex h-9 w-full items-center justify-center gap-2 border border-[#171717] bg-[#171717] px-3 text-xs font-black uppercase text-[#FFD400] transition hover:bg-neutral-800 disabled:opacity-50"
                      >
                        {isBookingBiteship && (
                          <LoaderCircle className="size-3.5 animate-spin" />
                        )}
                        <span>Booking &amp; Dapatkan Resi Biteship</span>
                      </button>
                    </div>
                  )}
              </div>
            ) : null}

            {shipmentIdBiteship && hasBiteshipTracking && onRefreshTracking && (
              <div className="border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                <button
                  type="button"
                  disabled={isRefreshingTracking}
                  onClick={() => void onRefreshTracking(shipmentIdBiteship)}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 border border-[#171717] bg-white px-3 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#FFD400] disabled:opacity-50"
                >
                  {isRefreshingTracking && (
                    <LoaderCircle className="size-3.5 animate-spin" />
                  )}
                  <span>Perbarui Status Tracking Biteship</span>
                </button>
              </div>
            )}

            {shipmentIdBiteship && hasBiteshipTracking && onRefreshTracking && (
              <div className="border border-[#E5E7EB] bg-[#F9FAFB] p-3">
                <button
                  type="button"
                  disabled={isRefreshingTracking}
                  onClick={() => void onRefreshTracking(shipmentIdBiteship)}
                  className="inline-flex h-8 w-full items-center justify-center gap-1.5 border border-[#171717] bg-white px-3 text-[11px] font-black uppercase text-[#171717] transition hover:bg-[#FFD400] disabled:opacity-50"
                >
                  {isRefreshingTracking && (
                    <LoaderCircle className="size-3.5 animate-spin" />
                  )}
                  <span>Perbarui Status Tracking Biteship</span>
                </button>
              </div>
            )}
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

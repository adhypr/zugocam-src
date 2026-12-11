"use client";

import type {
  Pengajuan,
  JenisLayanan,
} from "@/features/purnajual/purnajual.types";
import { useDetailPurnajual } from "@/features/purnajual/use-detail-purnajual";
import { statusLabel } from "@/features/purnajual/purnajual.constants";
import { LampiranPengajuan } from "./lampiran-pengajuan";
import { TindakanAdminPurnajual } from "./tindakan-admin-purnajual";
import { FormResiPurnajual } from "./form-resi-purnajual";
import { RiwayatPurnajual } from "./riwayat-purnajual";

export function DetailPurnajual({
  record,
  jenis,
  admin,
  reference,
}: {
  readonly record: Pengajuan;
  readonly jenis: JenisLayanan;
  readonly admin: boolean;
  readonly reference: string;
}) {
  const model = useDetailPurnajual(record, jenis, admin, reference);
  const { pending, action, error } = model;
  return (
    <section className="space-y-4 border-2 border-[#171717] bg-white p-5">
      <h2 className="font-black">
        Detail {record.claimNumber ?? record.returnNumber}
      </h2>
      <p className="text-sm font-bold">
        {statusLabel[record.status] ?? record.status}
      </p>
      <p className="whitespace-pre-wrap break-words text-sm">
        {record.description}
      </p>
      {record.warrantyUnit && (
        <p className="text-xs">
          {record.warrantyUnit.orderItem.productName} · Serial{" "}
          {record.warrantyUnit.serialNumber}
        </p>
      )}
      {record.requestedRefundAmount && (
        <p className="text-sm">
          Nominal diajukan: Rp
          {Number(record.requestedRefundAmount).toLocaleString("id-ID")} ·
          Disetujui:{" "}
          {record.approvedRefundAmount
            ? `Rp${Number(record.approvedRefundAmount).toLocaleString("id-ID")}`
            : "Menunggu peninjauan"}
        </p>
      )}
      {record.adminNote && (
        <p className="whitespace-pre-wrap text-sm">
          Catatan admin: {record.adminNote}
        </p>
      )}
      {record.rejectionReason && (
        <p className="text-sm text-red-700">
          Alasan ditolak: {record.rejectionReason}
        </p>
      )}
      <p className="text-sm">
        {jenis === "garansi"
          ? "Resi hasil servis / penggantian"
          : "Resi pengembalian ke toko"}
        : {record.shippingCourier ?? record.returnCourier ?? "Belum tersedia"}{" "}
        {record.shippingTrackingNumber ?? record.returnTrackingNumber ?? ""}
      </p>
      <LampiranPengajuan record={record} admin={admin} model={model} />
      <TindakanAdminPurnajual
        record={record}
        jenis={jenis}
        admin={admin}
        model={model}
      />
      <FormResiPurnajual jenis={jenis} admin={admin} model={model} />
      {!admin && ["SUBMITTED", "UNDER_REVIEW"].includes(record.status) && (
        <button
          disabled={pending}
          type="button"
          className="border p-2 text-xs text-red-700"
          onClick={() =>
            action.mutate({
              suffix: "cancel",
              post: jenis === "garansi",
              body: {},
            })
          }
        >
          Batalkan Pengajuan
        </button>
      )}
      <RiwayatPurnajual record={record} />
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {pending && (
        <p role="status" className="text-sm">
          Menyimpan...
        </p>
      )}
    </section>
  );
}

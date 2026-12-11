"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { jalankanAksiPurnajual, unggahFoto } from "./purnajual.api";
import type { Pengajuan, JenisLayanan, AksiPurnajual } from "./purnajual.types";

export function useDetailPurnajual(
  record: Pengajuan,
  jenis: JenisLayanan,
  admin: boolean,
  reference: string,
) {
  const client = useQueryClient();
  const [note, setNote] = useState("");
  const [courier, setCourier] = useState("");
  const [tracking, setTracking] = useState("");
  const [resolution, setResolution] = useState("REPAIRED");
  const [receipt, setReceipt] = useState("");
  const [error, setError] = useState("");
  const action = useMutation({
    mutationFn: (input: AksiPurnajual) =>
      jalankanAksiPurnajual(jenis, admin, reference, input),
    onSuccess: async () => {
      setError("");
      await client.invalidateQueries({ queryKey: ["purnajual"] });
      await client.invalidateQueries({ queryKey: ["retur"] });
    },
    onError: (e: Error) => setError(e.message),
    retry: false,
  });
  const upload = useMutation({
    mutationFn: async (file: File) => unggahFoto(jenis, reference, file),
    onSuccess: async () => {
      setError("");
      await client.invalidateQueries({ queryKey: ["purnajual"] });
    },
    onError: (e: Error) => setError(e.message),
    retry: false,
  });
  const pending = action.isPending || upload.isPending;
  function change(status: string) {
    if (status === "REJECTED" && note.trim().length < 3) {
      setError("Isi alasan penolakan minimal 3 karakter.");
      return;
    }
    action.mutate({
      suffix: jenis === "garansi" ? "status" : "review",
      body: {
        status,
        adminNote: note,
        ...(status === "REJECTED" ? { rejectionReason: note } : {}),
        ...(jenis === "garansi" && status === "COMPLETED"
          ? { resolution }
          : {}),
      },
    });
  }
  const canShipping =
    jenis === "garansi"
      ? admin &&
        [
          "APPROVED",
          "WAITING_FOR_PRODUCT",
          "PRODUCT_RECEIVED",
          "IN_REPAIR",
          "COMPLETED",
        ].includes(record.status)
      : record.requestType === "RETURN_AND_REFUND" &&
        (admin
          ? ["APPROVED", "WAITING_FOR_ITEM"].includes(record.status)
          : record.status === "APPROVED");
  return {
    note,
    setNote,
    courier,
    setCourier,
    tracking,
    setTracking,
    resolution,
    setResolution,
    receipt,
    setReceipt,
    error,
    action,
    upload,
    pending,
    change,
    canShipping,
  };
}
export type ModelDetailPurnajual = ReturnType<typeof useDetailPurnajual>;

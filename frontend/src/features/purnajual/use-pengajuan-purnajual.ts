"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pilihanBarang, unggahFoto, buatPengajuan } from "./purnajual.api";
import { validasiFoto } from "./purnajual.utils";
import type { JenisLayanan } from "./purnajual.types";

export function usePengajuanPurnajual(
  jenis: JenisLayanan,
  admin: boolean,
  onCreated: (reference: string) => void,
) {
  const client = useQueryClient();
  const [form, setForm] = useState(false);
  const [barang, setBarang] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Kerusakan produk");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("DEFECTIVE");
  const [requestType, setRequestType] = useState("RETURN_AND_REFUND");
  const [files, setFiles] = useState<File[]>([]);
  const [created, setCreated] = useState("");
  const [error, setError] = useState("");
  const eligible = useQuery({
    queryKey: ["purnajual", jenis, "pilihan"],
    queryFn: () => pilihanBarang(jenis),
    enabled: !admin && form,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: async () => {
      let reference = created;
      if (!reference) {
        const item = eligible.data?.find((v) => v.id === barang);
        if (!item) throw new Error("Pilih barang yang memenuhi syarat.");
        validasiFoto(files);
        if (files.length === 0)
          throw new Error("Lampirkan minimal satu foto kondisi barang.");
        const body =
          jenis === "garansi"
            ? {
                orderId: item.orderId,
                warrantyUnitId: item.id,
                subject,
                issueCategory: category,
                description,
              }
            : {
                orderId: item.orderId,
                requestType,
                reason,
                description,
                items: [{ orderItemId: item.id, quantity }],
              };
        const result = await buatPengajuan(jenis, body);
        reference =
          jenis === "garansi" ? result.data.id : result.data.returnNumber!;
        // Simpan referensi sebelum unggah agar percobaan ulang tidak membuat pengajuan baru.
        setCreated(reference);
      }
      for (const file of files) {
        await unggahFoto(jenis, reference, file);
        setFiles((prev) => prev.filter((f) => f !== file));
      }
      return reference;
    },
    onSuccess: async (reference) => {
      setForm(false);
      setCreated("");
      setFiles([]);
      setDescription("");
      onCreated(reference);
      setError("");
      await client.invalidateQueries({ queryKey: ["purnajual"] });
      await client.invalidateQueries({ queryKey: ["retur"] });
    },
    onError: (e: Error) => setError(e.message),
    retry: false,
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    mutation.mutate();
  }
  return {
    form,
    setForm,
    barang,
    setBarang,
    subject,
    setSubject,
    category,
    setCategory,
    description,
    setDescription,
    quantity,
    setQuantity,
    reason,
    setReason,
    requestType,
    setRequestType,
    files,
    setFiles,
    created,
    error,
    setError,
    eligible,
    mutation,
    submit,
  };
}
export type ModelPengajuanPurnajual = ReturnType<typeof usePengajuanPurnajual>;

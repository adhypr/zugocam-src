"use client";

import type { JenisLayanan } from "@/features/purnajual/purnajual.types";
import type { ModelPengajuanPurnajual } from "@/features/purnajual/use-pengajuan-purnajual";
import { validasiFoto } from "@/features/purnajual/purnajual.utils";
import { inputClass, buttonClass } from "./purnajual.styles";
import { FieldKeluhanPengajuan } from "./field-keluhan-pengajuan";

export function FormPengajuanPurnajual({
  jenis,
  model,
}: {
  readonly jenis: JenisLayanan;
  readonly model: ModelPengajuanPurnajual;
}) {
  const {
    setForm,
    barang,
    setBarang,
    description,
    setDescription,
    files,
    setFiles,
    created,
    error,
    setError,
    eligible,
    mutation,
    submit,
  } = model;
  if (!model.form) return null;
  return (
    <form onSubmit={submit} className="space-y-4 border bg-white p-5">
      {created && (
        <p role="status" className="bg-amber-50 p-3 text-sm">
          Pengajuan {created} sudah tersimpan. Unggah bukti belum selesai; tekan
          Lanjutkan Unggah Foto untuk mencoba lagi tanpa membuat pengajuan baru.
        </p>
      )}
      <fieldset
        disabled={mutation.isPending || !!created}
        className="space-y-3"
      >
        <label className="block text-xs font-bold">
          Barang pesanan
          <select
            required
            value={barang}
            onChange={(e) => setBarang(e.target.value)}
            className={inputClass}
          >
            <option value="">Pilih barang</option>
            {eligible.data?.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        {eligible.isPending && <p role="status">Memuat barang...</p>}
        {eligible.isError && (
          <p role="alert">
            {eligible.error.message}{" "}
            <button type="button" onClick={() => void eligible.refetch()}>
              Coba lagi
            </button>
          </p>
        )}
        {eligible.isSuccess && eligible.data.length === 0 && (
          <p className="text-sm">
            Belum ada barang yang memenuhi syarat. Garansi memerlukan unit aktif
            dengan serial dan masa garansi terdaftar; retur/refund memerlukan
            pesanan selesai yang sudah dibayar. Hubungi toko bila datanya belum
            sesuai.
          </p>
        )}
        <FieldKeluhanPengajuan jenis={jenis} model={model} />
        <label className="block text-xs font-bold">
          Keluhan / kronologi
          <textarea
            required
            minLength={jenis === "garansi" ? 20 : 10}
            maxLength={jenis === "garansi" ? 20000 : 5000}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-bold">
          Foto bukti (1–5 foto, maksimal 5 MB/foto)
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => {
              const next = Array.from(e.target.files ?? []);
              try {
                validasiFoto(next);
                setFiles(next);
                setError("");
              } catch (err) {
                setFiles([]);
                e.target.value = "";
                setError(
                  err instanceof Error ? err.message : "Foto tidak valid",
                );
              }
            }}
            className={inputClass}
          />
        </label>
      </fieldset>
      <ul className="text-xs">
        {files.map((f) => (
          <li key={f.name + f.lastModified}>{f.name}</li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button
          disabled={mutation.isPending || (!created && !barang)}
          className={buttonClass}
          type="submit"
        >
          {mutation.isPending
            ? "Mengirim..."
            : created
              ? "Lanjutkan Unggah Foto"
              : "Kirim Pengajuan"}
        </button>
        {!created && (
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => setForm(false)}
            className="text-xs font-bold"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}

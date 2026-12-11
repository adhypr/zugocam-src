"use client";

import type { Pengajuan } from "@/features/purnajual/purnajual.types";
import type { ModelDetailPurnajual } from "@/features/purnajual/use-detail-purnajual";
import Image from "next/image";
import { tautanBukti } from "@/features/purnajual/purnajual.utils";
import { inputClass } from "./purnajual.styles";

export function LampiranPengajuan({
  record,
  admin,
  model,
}: {
  readonly record: Pengajuan;
  readonly admin: boolean;
  readonly model: ModelDetailPurnajual;
}) {
  const { upload, pending } = model;
  return (
    <>
      <div className="flex flex-wrap gap-3">
        {record.attachments?.map((a) => {
          const href = tautanBukti(a);
          return href ? (
            <a
              className="border p-3 text-xs font-bold underline"
              key={a.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {a.mimeType?.startsWith("image/") && (
                <Image
                  src={href}
                  width={96}
                  height={96}
                  unoptimized
                  alt={`Bukti: ${a.originalName}`}
                  className="mb-2 size-24 object-cover"
                />
              )}
              Lihat foto: {a.originalName}
            </a>
          ) : (
            <span key={a.id}>Tautan bukti tidak valid</span>
          );
        })}
      </div>
      {!admin && ["SUBMITTED", "UNDER_REVIEW"].includes(record.status) && (
        <label className="block text-xs font-bold">
          Tambahkan foto jika unggahan sebelumnya gagal
          <input
            type="file"
            disabled={pending}
            accept="image/jpeg,image/png,image/webp,image/avif"
            className={inputClass}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload.mutate(f);
              e.target.value = "";
            }}
          />
        </label>
      )}
    </>
  );
}

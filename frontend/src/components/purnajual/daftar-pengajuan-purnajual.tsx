"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { daftarLayanan } from "@/features/purnajual/purnajual.api";
import type { JenisLayanan } from "@/features/purnajual/purnajual.types";
import { statusLabel } from "@/features/purnajual/purnajual.constants";

export function DaftarPengajuanPurnajual({
  jenis,
  admin,
  onPilih,
}: {
  readonly jenis: JenisLayanan;
  readonly admin: boolean;
  readonly onPilih: (reference: string) => void;
}) {
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ["purnajual", jenis, admin, page],
    queryFn: () => daftarLayanan(jenis, admin, page),
    retry: false,
  });
  return (
    <>
      {list.isPending ? (
        <p role="status">Memuat pengajuan...</p>
      ) : list.isError ? (
        <p role="alert">
          {list.error.message}{" "}
          <button onClick={() => void list.refetch()} className="underline">
            Coba lagi
          </button>
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {list.data.items.length === 0 && (
              <p className="border bg-white p-5 text-sm">
                Belum ada pengajuan.
              </p>
            )}
            {list.data.items.map((v) => {
              const ref = jenis === "garansi" ? v.id : v.returnNumber!;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onPilih(ref)}
                  className="flex w-full items-start justify-between gap-3 border border-[#171717] bg-white p-4 text-left"
                >
                  <div>
                    <p className="font-bold">
                      {v.claimNumber ?? v.returnNumber}
                    </p>
                    <p className="text-xs">
                      {v.subject ?? v.order?.orderNumber}{" "}
                      {admin
                        ? `· ${v.customer?.name ?? v.user?.name ?? ""}`
                        : ""}
                    </p>
                  </div>
                  <span className="bg-yellow-50 p-2 text-xs font-bold">
                    {statusLabel[v.status] ?? v.status}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex justify-between text-xs">
            <button disabled={page === 1} onClick={() => setPage((v) => v - 1)}>
              Sebelumnya
            </button>
            <span>
              {page} / {Math.max(1, list.data.totalPages)}
            </span>
            <button
              disabled={page >= list.data.totalPages}
              onClick={() => setPage((v) => v + 1)}
            >
              Berikutnya
            </button>
          </div>
        </>
      )}
    </>
  );
}

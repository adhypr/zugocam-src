"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";
import { detailLayanan } from "@/features/purnajual/purnajual.api";
import type { JenisLayanan } from "@/features/purnajual/purnajual.types";
import { usePengajuanPurnajual } from "@/features/purnajual/use-pengajuan-purnajual";
import { FormPengajuanPurnajual } from "./form-pengajuan-purnajual";
import { DaftarPengajuanPurnajual } from "./daftar-pengajuan-purnajual";
import { DetailPurnajual } from "./detail-purnajual";
import { RegistrasiGaransi } from "./registrasi-garansi";
import { ProdukPembelianGaransi } from "./produk-pembelian-garansi";
import { buttonClass } from "./purnajual.styles";

export function PanelPurnajual({
  jenis,
  admin = false,
}: {
  readonly jenis: JenisLayanan;
  readonly admin?: boolean;
}) {
  const [selected, setSelected] = useState("");
  const model = usePengajuanPurnajual(jenis, admin, setSelected);
  const { form, setForm, setBarang, setError } = model;
  const detail = useQuery({
    queryKey: ["purnajual", jenis, admin, selected],
    queryFn: () => detailLayanan(jenis, admin, selected),
    enabled: !!selected,
    retry: false,
  });
  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <IkonZugocam
            nama={jenis === "garansi" ? "garansi" : "retur"}
            ukuran={44}
          />
          <div>
            <h1 className="text-xl font-black">
              {jenis === "garansi" ? "Klaim Garansi" : "Pengembalian & Refund"}
            </h1>
            <p className="text-xs text-[#737373]">
              {admin
                ? "Tinjau pengajuan, bukti, dan pembaruan pengiriman."
                : jenis === "garansi"
                  ? "Ajukan keluhan untuk unit bergaransi aktif dan pantau penanganannya."
                  : "Ajukan pengembalian dana dari pesanan selesai yang sudah dibayar."}
            </p>
          </div>
        </div>
        {!admin && !form && (
          <button
            type="button"
            className={buttonClass}
            onClick={() => {
              setForm(true);
              setBarang("");
              setError("");
            }}
          >
            Ajukan {jenis === "garansi" ? "Klaim" : "Retur / Refund"}
          </button>
        )}
      </header>
      {admin && jenis === "garansi" && <RegistrasiGaransi />}
      {!admin && jenis === "garansi" && <ProdukPembelianGaransi />}
      <FormPengajuanPurnajual jenis={jenis} model={model} />
      <DaftarPengajuanPurnajual
        jenis={jenis}
        admin={admin}
        onPilih={setSelected}
      />
      {selected &&
        (detail.isPending ? (
          <p role="status">Memuat detail...</p>
        ) : detail.isError ? (
          <p role="alert">
            {detail.error.message}{" "}
            <button onClick={() => void detail.refetch()}>Coba lagi</button>
          </p>
        ) : (
          detail.data && (
            <DetailPurnajual
              key={selected}
              record={detail.data.data}
              jenis={jenis}
              admin={admin}
              reference={selected}
            />
          )
        ))}
    </div>
  );
}

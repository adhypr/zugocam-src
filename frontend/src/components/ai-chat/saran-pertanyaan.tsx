"use client";
import { T } from "@/i18n/text";
import { t } from "@/i18n/language.store";

import { ArrowUpRight, Lightbulb } from "lucide-react";

import type { AiMode } from "@/features/ai-chat/ai-chat.types";

// Properti saran pertanyaan.
interface SaranPertanyaanProps {
  readonly mode: AiMode;
  readonly onSelect: (question: string) => void;
}

// Saran pertanyaan berdasarkan mode Eza.
export function SaranPertanyaan({ mode, onSelect }: SaranPertanyaanProps) {
  const saranPencarian = [
    "Rekomendasikan kamera untuk pemula.",
    "Kamera yang bagus untuk video dan vlog?",
    "Bantu pilih kamera sesuai anggaran.",
  ];

  const saranSpesifikasi = [
    "Jelaskan spesifikasi utama produk ini.",
    "Apa kelebihan dan kekurangannya?",
    "Apakah produk ini cocok untuk pemula?",
  ];

  const daftarSaran = mode === "pencarian" ? saranPencarian : saranSpesifikasi;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <Lightbulb className="size-3.5 text-yellow-600" />

        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          <T>{"Coba tanyakan"}</T>
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {daftarSaran.map((pertanyaan) => (
          <button
            key={pertanyaan}
            type="button"
            onClick={() => onSelect(t(pertanyaan))}
            className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-left text-xs leading-5 text-neutral-600 transition hover:border-yellow-400 hover:bg-yellow-50 hover:text-neutral-950"
          >
            <span>
              <T>{pertanyaan}</T>
            </span>

            <ArrowUpRight className="size-3.5 shrink-0 text-neutral-400" />
          </button>
        ))}
      </div>
    </div>
  );
}

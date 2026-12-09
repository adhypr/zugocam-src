"use client";
import { getIntlLocale } from "@/i18n/language.store";
import { useBahasa } from "@/i18n/language.store";

import { T } from "@/i18n/text";

import { CalendarDays, Mail, ShieldCheck, UserRound } from "lucide-react";

import type { ProfilPengguna } from "@/features/pengguna/pengguna.types";

// Properti informasi profil.
interface InformasiProfilProps {
  readonly profil: ProfilPengguna;
}

// Format tanggal pembuatan akun.
function formatTanggal(tanggal: string): string {
  const nilaiTanggal = new Date(tanggal);

  if (Number.isNaN(nilaiTanggal.getTime())) {
    return "Tidak tersedia";
  }

  return new Intl.DateTimeFormat(getIntlLocale(), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(nilaiTanggal);
}

// Menampilkan informasi akun.
export function InformasiProfil({ profil }: InformasiProfilProps) {
  useBahasa();

  const inisial = profil.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((bagian) => bagian[0]?.toUpperCase() ?? "")
    .join("");

  const labelPeran =
    profil.role === "ADMIN" || profil.role === "SUPER_ADMIN"
      ? "Administrator"
      : "Pelanggan";

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="h-24 bg-linear-to-r from-yellow-300 via-yellow-400 to-yellow-200" />

      <div className="px-5 pb-6">
        <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex size-20 items-center justify-center rounded-2xl border-4 border-white bg-neutral-950 text-2xl font-extrabold text-yellow-400 shadow-sm">
            {inisial || <UserRound className="size-8" />}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-bold text-green-700">
            <ShieldCheck className="size-3.5" />
            <T>{"Akun aktif"}</T>
          </span>
        </div>

        <div className="mt-4">
          <h2 className="text-xl font-extrabold text-neutral-950">
            {profil.name}
          </h2>

          <p className="mt-1 text-xs font-semibold text-neutral-500">
            {labelPeran}
          </p>
        </div>

        <div className="mt-6 grid gap-3 border-t border-neutral-100 pt-5 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 size-4 text-neutral-400" />

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                <T>{"Email akun"}</T>
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-neutral-800">
                {profil.email}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 size-4 text-neutral-400" />

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                <T>{"Bergabung sejak"}</T>
              </p>

              <p className="mt-1 text-sm font-semibold text-neutral-800">
                {formatTanggal(profil.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-5 rounded-xl bg-neutral-50 p-3 text-[11px] leading-5 text-neutral-500">
          <T>
            {
              "Email digunakan sebagai identitas login dan tidak dapat diubah melalui formulir profil."
            }
          </T>
        </p>
      </div>
    </section>
  );
}

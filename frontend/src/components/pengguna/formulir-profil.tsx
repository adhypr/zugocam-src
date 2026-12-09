"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState } from "react";

import type { SubmitEvent } from "react";

import { LoaderCircle, Save, UserRound } from "lucide-react";

import { toast } from "sonner";

import { useUbahProfilPengguna } from "@/features/pengguna/pengguna.hooks";

import type { ProfilPengguna } from "@/features/pengguna/pengguna.types";

// Properti formulir profil.
interface FormulirProfilProps {
  readonly profil: ProfilPengguna;
}

// Formulir pengaturan informasi dasar akun.
export function FormulirProfil({ profil }: FormulirProfilProps) {
  const { t } = useBahasa();

  const [name, setName] = useState(profil.name);

  const [phone, setPhone] = useState(profil.phone ?? "");

  const mutation = useUbahProfilPengguna();

  // Menyelaraskan nilai ketika data profil diperbarui.
  useEffect(() => {
    setName(profil.name);
    setPhone(profil.phone ?? "");
  }, [profil.name, profil.phone]);

  // Menyimpan perubahan profil.
  async function simpanProfil(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const namaBersih = name.trim();
    const teleponBersih = phone.trim();

    if (namaBersih.length < 2) {
      toast.error(t("Nama minimal 2 karakter."));
      return;
    }

    if (teleponBersih.length > 0 && teleponBersih.length < 8) {
      toast.error(t("Nomor telepon minimal 8 karakter."));
      return;
    }

    try {
      const response = await mutation.mutateAsync({
        name: namaBersih,
        phone: teleponBersih || null,
      });

      toast.success(t(response.message));
    } catch (error) {
      toast.error(
        t(error instanceof Error ? error.message : "Profil gagal diperbarui."),
      );
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
          <UserRound className="size-5" />
        </div>

        <div>
          <h2 className="text-base font-extrabold text-neutral-950">
            <T>{"Informasi pribadi"}</T>
          </h2>

          <p className="mt-1 text-xs text-neutral-500">
            <T>{"Perbarui informasi dasar akunmu."}</T>
          </p>
        </div>
      </div>

      <form
        onSubmit={(event) => {
          void simpanProfil(event);
        }}
        className="space-y-4"
      >
        <label className="block space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Nama lengkap"}</T>
          </span>

          <input
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            disabled={mutation.isPending}
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-xs font-semibold text-neutral-700">Email</span>

          <input
            type="email"
            value={profil.email}
            readOnly
            disabled
            className="h-11 w-full cursor-not-allowed rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm text-neutral-500"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-xs font-semibold text-neutral-700">
            <T>{"Nomor telepon"}</T>
          </span>

          <input
            type="tel"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
            }}
            maxLength={32}
            autoComplete="tel"
            disabled={mutation.isPending}
            placeholder="08xxxxxxxxxx"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <div className="flex justify-end border-t border-neutral-100 pt-4">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-bold text-neutral-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {mutation.isPending ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                <T>{"Menyimpan..."}</T>
              </>
            ) : (
              <>
                <Save className="size-4" />
                <T>{"Simpan perubahan"}</T>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

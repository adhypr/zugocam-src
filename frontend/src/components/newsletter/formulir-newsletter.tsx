"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState } from "react";

import type { SubmitEvent } from "react";

import { CheckCircle2, LoaderCircle, Mail } from "lucide-react";

import { useMutation } from "@tanstack/react-query";

import { toast } from "sonner";

import { langgananNewsletter } from "@/features/newsletter/newsletter.api";

// Formulir pendaftaran newsletter.
export function FormulirNewsletter() {
  const { t } = useBahasa();

  const [email, setEmail] = useState("");

  const [consent, setConsent] = useState(false);

  const mutation = useMutation({
    mutationFn: langgananNewsletter,
    retry: false,
  });

  // Mengirim email setelah validasi formulir.
  async function prosesLangganan(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const emailBersih = email.trim().toLowerCase();

    if (!emailBersih) {
      toast.error(t("Masukkan alamat email terlebih dahulu."));
      return;
    }

    if (!consent) {
      toast.error(t("Berikan persetujuan sebelum berlangganan."));
      return;
    }

    try {
      const hasil = await mutation.mutateAsync({
        email: emailBersih,
        consent: true,
        source: "website-footer",
      });

      if (!hasil.success) {
        throw new Error(hasil.message || "Pendaftaran newsletter gagal.");
      }

      toast.success(t(hasil.message));

      setEmail("");
      setConsent(false);
    } catch (error) {
      toast.error(
        t(
          error instanceof Error
            ? error.message
            : "Newsletter belum berhasil didaftarkan.",
        ),
      );
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void prosesLangganan(event);
      }}
      className="w-full max-w-xl"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <Mail className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />

          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
            required
            maxLength={191}
            autoComplete="email"
            placeholder={t("Masukkan alamat email")}
            aria-label={t("Alamat email newsletter")}
            disabled={mutation.isPending}
            className="h-12 w-full rounded-xl border border-neutral-200 bg-white pl-11 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/10 disabled:bg-neutral-100"
          />
        </label>

        <button
          type="submit"
          disabled={mutation.isPending || !consent}
          className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 text-sm font-bold text-neutral-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {mutation.isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              <T>{"Memproses"}</T>
            </>
          ) : (
            "Berlangganan"
          )}
        </button>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => {
            setConsent(event.target.checked);
          }}
          disabled={mutation.isPending}
          className="mt-0.5 size-4 shrink-0 accent-yellow-500"
        />

        <span className="text-[11px] leading-5 text-neutral-500">
          <T>
            {
              "Saya setuju menerima informasi, artikel, dan pembaruan dari Zugocam melalui email. Saya memahami bahwa alamat email saya akan disimpan untuk keperluan newsletter."
            }
          </T>
        </span>
      </label>

      {mutation.isSuccess && (
        <output
          aria-live="polite"
          className="mt-3 flex items-center gap-2 text-xs font-semibold text-green-700"
        >
          <CheckCircle2 className="size-4" />
          <T>{"Email berhasil dikirim untuk pendaftaran."}</T>
        </output>
      )}
    </form>
  );
}

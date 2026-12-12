"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useState, type FormEvent } from "react";

import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

import { langgananNewsletter } from "@/features/newsletter/newsletter.api";
import { ApiError } from "@/lib/api-client";

export function BagianNewsletter() {
  const { t } = useBahasa();

  const [email, setEmail] = useState("");
  const [sedangKirim, setSedangKirim] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = email.trim();
    if (!trimmed) return;

    setSedangKirim(true);

    try {
      const respons = await langgananNewsletter({
        email: trimmed,
        consent: true,
        source: "storefront-footer",
      });
      toast.success(
        t(
          respons.message ||
            "Terima kasih! Kamu telah berlangganan newsletter.",
        ),
      );
      setEmail("");
    } catch (error) {
      const pesan =
        error instanceof ApiError
          ? error.message
          : "Gagal mendaftarkan email ke newsletter.";
      toast.error(t(pesan));
    } finally {
      setSedangKirim(false);
    }
  }

  return (
    <section
      aria-labelledby="newsletter-title"
      className="mt-12 border-t border-[#E5E7EB] bg-[#FFD400] py-7"
    >
      <div className="container-zugocam flex flex-col justify-between gap-5 lg:flex-row lg:items-center lg:gap-8">
        <div className="flex items-start gap-3.5 sm:items-center">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-none border-2 border-[#171717] bg-[#FFE44D] text-[#171717]">
            <Mail size={21} strokeWidth={2.2} />
          </span>

          <div>
            <h2
              id="newsletter-title"
              className="text-base font-black tracking-tight text-[#171717] sm:text-lg"
            >
              <T>{"Dapatkan Update Kamera & Promo Spesial!"}</T>
            </h2>

            <p className="mt-0.5 text-xs text-[#171717]/80">
              <T>
                {
                  "Berlangganan newsletter ZUGOCAM untuk info kamera terbaru, promo eksklusif, dan tips fotografi."
                }
              </T>
            </p>
          </div>
        </div>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="flex w-full max-w-xl flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            <T>{"Masukkan email Anda"}</T>
          </label>
          <input
            id="newsletter-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            placeholder={t("Masukkan email Anda...")}
            className="min-h-11 w-full min-w-0 flex-1 rounded-none border border-[#171717]/15 bg-white px-4 text-xs text-[#171717] placeholder:text-[#858B96] focus:border-[#171717] focus:outline-none"
          />

          <button
            type="submit"
            disabled={sedangKirim}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-none bg-[#171717] px-6 text-xs font-black uppercase tracking-wider text-white transition-colors hover:bg-[#2c2c2c] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {sedangKirim ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>
                  <T>{"Mengirim..."}</T>
                </span>
              </>
            ) : (
              <span>
                <T>{"Berlangganan"}</T>
              </span>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}

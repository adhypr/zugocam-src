"use client";

import { useState, type FormEvent } from "react";

import { ArrowRight, Mail } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function BagianNewsletter() {
  const [email, setEmail] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    toast.info(
      "Newsletter ZUGOCAM akan diaktifkan setelah modul newsletter terhubung.",
    );
  }

  return (
    <section
      aria-labelledby="newsletter-title"
      className="container-zugocam my-16"
    >
      <div className="relative overflow-hidden rounded-[28px] bg-[#FFD400] px-6 py-10 md:px-12 md:py-14 lg:px-16">
        <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border-[35px] border-black/[0.04]" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-[#171717]/60">
              ZUGOCAM Community
            </p>

            <h2
              id="newsletter-title"
              className="text-3xl font-black tracking-tight text-[#171717] md:text-5xl"
            >
              Bergabung bersama ZUGOCAM
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#171717]/75 md:text-base">
              Dapatkan informasi kamera terbaru, tips fotografi, panduan produk,
              dan kabar menarik dari ZUGOCAM.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-full bg-white p-2 shadow-sm sm:flex-row"
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 px-4">
              <Mail size={20} className="shrink-0 text-[#858B96]" />

              <span className="sr-only">Alamat email</span>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                placeholder="Masukkan alamat email"
                className="h-12 w-full min-w-0 bg-transparent text-sm text-[#171717] outline-none placeholder:text-[#858B96]"
              />
            </label>

            <Button
              type="submit"
              size="lg"
              variant="dark"
              className="shrink-0 rounded-full"
            >
              Berlangganan
              <ArrowRight size={18} />
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}

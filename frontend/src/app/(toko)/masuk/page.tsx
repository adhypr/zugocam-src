import { T } from "@/i18n/text";

import { Suspense } from "react";
import type { Metadata } from "next";

import { Camera, ShieldCheck, Sparkles } from "lucide-react";

import { FormulirMasuk } from "@/components/autentikasi/formulir-masuk";

export const metadata: Metadata = {
  title: "Masuk",
  description:
    "Masuk ke akun ZUGOCAM untuk berbelanja kamera dan perlengkapan fotografi.",
};

export default function MasukPage() {
  return (
    <section className="bg-[#F4F5F7] py-12 md:py-20">
      <div className="container-zugocam">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-sm lg:grid-cols-2">
          <div className="relative hidden overflow-hidden bg-[#FFD400] p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
            <div className="absolute -right-24 -top-24 size-80 rounded-full border-45 border-black/5" />

            <div className="relative">
              <div className="flex items-center gap-3">
                <Camera size={34} strokeWidth={2.5} />

                <span className="text-2xl font-black italic">ZUGOCAM</span>
              </div>

              <p className="mt-20 text-xs font-black uppercase tracking-[0.2em]">
                Your Photography Journey
              </p>

              <h2 className="mt-5 text-5xl font-black leading-tight tracking-tight">
                Make Every
                <br />
                Moment
                <br />
                <span className="text-white">Memorable.</span>
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-black/65">
                <T>
                  {
                    "Temukan kamera, eksplorasi kreativitas, dan abadikan setiap cerita bersama ZUGOCAM."
                  }
                </T>
              </p>
            </div>

            <div className="relative flex items-center gap-3 text-sm font-semibold">
              <ShieldCheck size={21} />
              <T>{"Pengalaman belanja yang aman dan nyaman."}</T>
            </div>

            <Sparkles
              size={110}
              className="absolute bottom-24 right-8 text-black/6"
            />
          </div>

          <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">
            <Suspense fallback={null}>
              <FormulirMasuk />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

import { T } from "@/i18n/text";

import { Suspense } from "react";
import type { Metadata } from "next";

import { Camera, CheckCircle2, Sparkles } from "lucide-react";

import { FormulirDaftar } from "@/components/autentikasi/formulir-daftar";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Buat akun ZUGOCAM dan temukan perlengkapan fotografi terbaik.",
};

export default function DaftarPage() {
  return (
    <section className="bg-[#F4F5F7] py-12 md:py-20">
      <div className="container-zugocam">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[28px] border border-[#E5E7EB] bg-white shadow-sm lg:grid-cols-2">
          <div className="relative hidden overflow-hidden bg-[#171717] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
            <div className="absolute -right-24 -top-20 size-80 rounded-full border-45 border-[#FFD400]/10" />

            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-[#FFD400] text-[#171717]">
                  <Camera size={27} />
                </span>

                <span className="text-2xl font-black italic">
                  ZUGO<span className="text-[#FFD400]">CAM</span>
                </span>
              </div>

              <p className="mt-20 text-xs font-black uppercase tracking-[0.2em] text-[#FFD400]">
                Become a Member
              </p>

              <h2 className="mt-5 text-5xl font-black leading-tight tracking-tight">
                Start Your
                <br />
                Creative
                <br />
                <span className="text-[#FFD400]">Journey.</span>
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-gray-400">
                <T>
                  {
                    "Bergabunglah dengan komunitas ZUGOCAM dan temukan perlengkapan yang mendukung setiap perjalanan fotografimu."
                  }
                </T>
              </p>
            </div>

            <div className="relative space-y-4">
              {[
                "Temukan kamera pilihan",
                "Jelajahi dunia fotografi",
                "Nikmati pengalaman belanja",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-gray-300"
                >
                  <CheckCircle2 size={19} className="text-[#FFD400]" />
                  <T>{item}</T>
                </div>
              ))}
            </div>

            <Sparkles
              size={100}
              className="absolute bottom-14 right-8 text-[#FFD400]/10"
            />
          </div>

          <div className="flex items-center justify-center p-7 sm:p-12 lg:p-14">
            <Suspense fallback={null}>
              <FormulirDaftar />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { Check } from "lucide-react";
import { T } from "@/i18n/text";

export function KekuatanPassword({ password }: { password: string }) {
  const score =
    password.length === 0
      ? 0
      : Number(password.length >= 8) +
        Number(/[a-z]/.test(password) && /[A-Z]/.test(password)) +
        Number(/\d/.test(password)) +
        Number(/[^a-zA-Z0-9]/.test(password));
  const label = !password
    ? "Belum diisi"
    : score <= 1
      ? "Lemah"
      : score <= 3
        ? "Sedang"
        : "Kuat";
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 text-xs">
        <span className="shrink-0 font-bold">
          <T>Kekuatan Password:</T>
        </span>
        <div aria-hidden="true" className="flex flex-1 gap-1">
          {[1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={`h-1.5 flex-1 ${level > score ? "bg-[#D4D4D4]" : score <= 1 ? "bg-red-600" : score <= 3 ? "bg-amber-500" : "bg-green-700"}`}
            />
          ))}
        </div>
        <span className="font-bold">
          <T>{label}</T>
        </span>
      </div>
      <div className="bg-[#F4F4F4] p-3 text-xs leading-relaxed">
        <p>
          <T>Gunakan password yang kuat dan tidak mudah ditebak:</T>
        </p>
        <p className="mt-1 flex items-center gap-2">
          <Check size={14} />
          <T>Minimal 8 karakter.</T>
        </p>
        <p className="flex items-center gap-2">
          <Check size={14} />
          <T>
            Disarankan kombinasi huruf besar, huruf kecil, angka, dan simbol.
          </T>
        </p>
      </div>
    </div>
  );
}

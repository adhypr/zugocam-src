"use client";

import { Languages } from "lucide-react";
import { useBahasa } from "@/i18n/language.store";

export function PilihanBahasa() {
  const { bahasa, setBahasa, t } = useBahasa();

  return (
    <fieldset className="flex shrink-0 items-center gap-1 border border-[#E5E7EB] bg-white p-1 text-[10px] font-extrabold">
      <legend className="sr-only">{t("Bahasa tampilan")}</legend>
      <Languages
        className="mx-1 hidden size-3.5 text-[#737987] sm:block"
        aria-hidden="true"
      />
      {(["id", "en"] as const).map((value) => (
        <button
          key={value}
          type="button"
          aria-label={value === "id" ? "Bahasa Indonesia" : "English"}
          aria-pressed={bahasa === value}
          onClick={() => setBahasa(value)}
          className={`min-h-7 min-w-7 px-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171717] ${bahasa === value ? "bg-[#FFD400] text-[#171717]" : "text-[#525866] hover:bg-[#F4F5F7]"}`}
        >
          {value.toUpperCase()}
        </button>
      ))}
    </fieldset>
  );
}

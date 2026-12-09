"use client";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState } from "react";

import { ArrowUp } from "lucide-react";

export function TombolKeAtas() {
  const { t } = useBahasa();

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY > 450);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label={t("Kembali ke atas")}
      onClick={() => {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }}
      className="fixed bottom-6 right-6 z-50 flex size-12 items-center justify-center rounded-none bg-[#171717] text-[#FFD400] shadow-xl transition-all hover:-translate-y-1 hover:bg-[#FFD400] hover:text-[#171717]"
    >
      <ArrowUp size={22} strokeWidth={2.5} />
    </button>
  );
}

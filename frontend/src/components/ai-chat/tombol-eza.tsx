"use client";
import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useState } from "react";

import { MessageCircle, X } from "lucide-react";

import type { AiMode } from "@/features/ai-chat/ai-chat.types";
import { usePanelPencarianEza } from "@/features/ai-chat/panel-pencarian.store";

import { PanelEza } from "./panel-eza";

// Properti tombol Eza.
interface TombolEzaProps {
  readonly mode: AiMode;
  readonly productSlug?: string;
  readonly productName?: string;
}

// Tombol floating untuk membuka panel Eza.
export function TombolEza({ mode, productSlug, productName }: TombolEzaProps) {
  const { t } = useBahasa();

  const [isOpen, setIsOpen] = useState(false);
  const isPencarianOpen = usePanelPencarianEza((state) => state.isOpen);

  useEffect(() => {
    if (isPencarianOpen) setIsOpen(false);
  }, [isPencarianOpen]);

  if (isPencarianOpen) return null;

  return (
    <>
      {isOpen && (
        <PanelEza
          mode={mode}
          {...(productSlug === undefined ? {} : { productSlug })}
          {...(productName === undefined ? {} : { productName })}
          onClose={() => setIsOpen(false)}
        />
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={t(isOpen ? "Tutup asisten Eza" : "Buka asisten Eza")}
        aria-expanded={isOpen}
        className="fixed bottom-5 right-4 z-70 flex h-14 items-center gap-2 rounded-full bg-yellow-400 px-5 text-sm font-bold text-neutral-950 shadow-xl transition hover:-translate-y-1 hover:bg-yellow-300 hover:shadow-2xl sm:right-6"
      >
        {isOpen ? (
          <X className="size-5" />
        ) : (
          <MessageCircle className="size-5" />
        )}

        <span>
          <T>{isOpen ? "Tutup Eza" : "Tanya Eza"}</T>
        </span>
      </button>
    </>
  );
}

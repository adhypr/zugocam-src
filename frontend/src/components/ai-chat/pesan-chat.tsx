"use client";

import {
  Sparkles,
  UserRound,
} from "lucide-react";

import { KartuProdukEza } from "./kartu-produk-eza";

import type {
  AiUiMessage,
} from "@/features/ai-chat/ai-chat.types";

// Properti satu pesan percakapan.
interface PesanChatProps {
  readonly message: AiUiMessage;
}

// Menampilkan gelembung percakapan pengguna atau Eza.
export function PesanChat({
  message,
}: PesanChatProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={`flex gap-2.5 ${
        isAssistant ? "items-start" : "flex-row-reverse items-start"
      }`}
    >
      <div
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
          isAssistant
            ? "bg-yellow-400 text-neutral-950"
            : "bg-neutral-200 text-neutral-700"
        }`}
      >
        {isAssistant ? (
          <Sparkles className="size-4" />
        ) : (
          <UserRound className="size-4" />
        )}
      </div>

      <div
        className={`min-w-0 max-w-[85%] space-y-2 ${
          isAssistant ? "items-start" : "items-end"
        }`}
      >
        <div
          className={`rounded-2xl px-3.5 py-3 text-sm leading-6 ${
            isAssistant
              ? "rounded-tl-sm bg-neutral-100 text-neutral-800"
              : "rounded-tr-sm bg-neutral-900 text-white"
          }`}
        >
          <p className="whitespace-pre-wrap wrap-break-word">
            {message.content}
          </p>
        </div>

        {isAssistant &&
          message.products &&
          message.products.length > 0 && (
            <div className="w-full space-y-2">
              <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Produk dari katalog Zugocam
              </p>

              {message.products.map((product) => (
                <KartuProdukEza
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}
      </div>
    </div>
  );
}

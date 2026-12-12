"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import { T } from "@/i18n/text";
import { useBahasa } from "@/i18n/language.store";

import { useEffect, useRef, useMemo } from "react";

import { RotateCcw, Sparkles, X } from "lucide-react";

import { useKirimPesanEza } from "@/features/ai-chat/ai-chat.hooks";
import {
  kunciPercakapanEza,
  PERCAKAPAN_KOSONG,
  usePercakapanEzaStore,
} from "@/features/ai-chat/ai-chat.store";

import type {
  AiChatRequest,
  AiMode,
  AiUiMessage,
} from "@/features/ai-chat/ai-chat.types";

import { InputChat } from "./input-chat";

import { PesanChat } from "./pesan-chat";

import { SaranPertanyaan } from "./saran-pertanyaan";

// Properti panel Eza.
interface PanelEzaProps {
  readonly id?: string;
  readonly mode: AiMode;
  readonly productSlug?: string;
  readonly productName?: string;
  readonly onClose: () => void;
  readonly placement?: "floating" | "searchbar";
}

// Menentukan salam pembuka sesuai mode.
function buatSalamPembuka(mode: AiMode, productName?: string): string {
  if (mode === "spesifikasi") {
    return `Halo! Aku Eza, asisten spesifikasi Zugocam. Aku siap membantu menjelaskan produk ${productName || "ini"}. Apa yang ingin kamu ketahui?`;
  }

  return "Halo! Aku Eza, asisten pencarian Zugocam. Aku bisa membantu menemukan kamera, lensa, dan perlengkapan fotografi yang sesuai dengan kebutuhanmu.";
}

// Panel chat utama Eza.
export function PanelEza({
  id,
  mode,
  productSlug,
  productName,
  onClose,
  placement = "floating",
}: PanelEzaProps) {
  const { t } = useBahasa();

  const key = kunciPercakapanEza(mode, productSlug);
  const conversation = usePercakapanEzaStore(
    (state) => state.sessions[key] ?? PERCAKAPAN_KOSONG,
  );
  const isPending = usePercakapanEzaStore((state) =>
    Boolean(state.pending[key]),
  );
  const isHydrated = usePercakapanEzaStore((state) => state.isHydrated);
  const ubahDraft = usePercakapanEzaStore((state) => state.ubahDraft);
  const mulaiKirim = usePercakapanEzaStore((state) => state.mulaiKirim);
  const selesaiKirim = usePercakapanEzaStore((state) => state.selesaiKirim);
  const mulaiBaru = usePercakapanEzaStore((state) => state.mulaiBaru);
  const messages = useMemo<AiUiMessage[]>(
    () => [
      {
        id: "welcome",
        role: "assistant",
        content: buatSalamPembuka(mode, productName),
      },
      ...conversation.messages,
    ],
    [conversation.messages, mode, productName],
  );
  const mutation = useKirimPesanEza();

  useEffect(() => {
    if (!usePercakapanEzaStore.persist.hasHydrated()) {
      void usePercakapanEzaStore.persist.rehydrate();
    }
  }, []);

  const messagesRef = useRef<HTMLDivElement | null>(null);

  // Mengikuti pesan terbaru pada percakapan.
  useEffect(() => {
    const container = messagesRef.current;
    container?.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isPending]);

  // Mengirim pesan ke backend.
  async function kirimPesan(nilai: string): Promise<void> {
    const message = nilai.trim();

    const request = mulaiKirim(key, message);
    if (!request) return;

    // Membuat payload sesuai mode percakapan.
    const payload: AiChatRequest = {
      mode,
      message,
      history: request.history,

      ...(mode === "spesifikasi" && productSlug ? { productSlug } : {}),
    };

    try {
      const response = await mutation.mutateAsync(payload);

      // Menambahkan jawaban Eza beserta produk terkait.
      const pesanAsisten: AiUiMessage = {
        id: `assistant-${request.requestId}`,
        role: "assistant",
        content: response.data.answer,
        products: response.data.products,
      };

      selesaiKirim(key, request.requestId, pesanAsisten);
    } catch (error) {
      // Memberikan pesan aman ketika request gagal.
      const pesanError =
        error instanceof Error
          ? error.message
          : "Maaf, Eza belum dapat merespons. Silakan coba kembali.";

      selesaiKirim(key, request.requestId, {
        id: `error-${request.requestId}`,
        role: "assistant",
        content: pesanError,
      });
    }
  }

  return (
    <dialog
      id={id}
      open
      aria-modal="false"
      aria-label={t("Asisten AI Eza")}
      className={`z-60 m-0 flex max-w-none flex-col overflow-hidden bg-white p-0 shadow-2xl ${
        placement === "searchbar"
          ? "fixed left-3 right-3 top-[var(--eza-panel-top)] bottom-auto h-[min(680px,var(--eza-available-height,60dvh))] w-auto sm:absolute sm:left-0 sm:right-auto sm:top-full sm:w-full origin-top rounded-b-2xl border-2 border-t-0 border-[#FFD400] motion-safe:animate-[eza-expand_180ms_ease-out]"
          : "fixed bottom-24 right-4 h-[min(680px,calc(100dvh-8rem))] w-[min(410px,calc(100vw-2rem))] rounded-3xl border border-neutral-200 sm:right-6"
      }`}
    >
      {/* Header panel. */}
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-100 bg-neutral-950 px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-yellow-400 text-neutral-950">
            <IkonZugocam nama="eza" ukuran={40} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold">Eza</h2>

              <span className="rounded-full bg-yellow-400/15 px-2 py-0.5 text-[9px] font-bold text-yellow-300">
                AI ASSISTANT
              </span>
            </div>

            <p className="mt-1 text-[10px] text-neutral-400">
              <T>
                {mode === "pencarian"
                  ? "Asisten pencarian produk"
                  : "Asisten spesifikasi produk"}
              </T>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => mulaiBaru(key)}
            disabled={!isHydrated}
            aria-label={t("Mulai percakapan baru")}
            title={t("Mulai percakapan baru")}
            className="flex size-9 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-800 hover:text-white disabled:opacity-50"
          >
            <RotateCcw className="size-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Tutup Eza")}
            className="flex size-9 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-800 hover:text-white"
          >
            <X className="size-5" />
          </button>
        </div>
      </header>

      {/* Area percakapan. */}
      <div
        ref={messagesRef}
        aria-live="polite"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain bg-white p-4"
      >
        <div className="flex items-center justify-center gap-2 text-[10px] text-neutral-400">
          <Sparkles className="size-3.5 text-yellow-500" />

          <span>
            <T>{"Percakapan dengan Eza"}</T>
          </span>
        </div>

        {messages.map((message) => (
          <PesanChat
            key={message.id}
            message={
              message.id === "welcome"
                ? { ...message, content: t(message.content) }
                : message
            }
          />
        ))}

        {isPending && (
          <div className="flex items-center gap-2 rounded-xl bg-neutral-100 px-3 py-3 text-xs text-neutral-500">
            <span className="flex gap-1">
              <span className="size-1.5 animate-bounce rounded-full bg-yellow-500" />
              <span className="size-1.5 animate-bounce rounded-full bg-yellow-500 [animation-delay:120ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-yellow-500 [animation-delay:240ms]" />
            </span>

            <span>
              <T>{"Eza sedang berpikir..."}</T>
            </span>
          </div>
        )}

        {messages.length === 1 && isHydrated && !isPending && (
          <SaranPertanyaan
            mode={mode}
            onSelect={(pertanyaan) => {
              void kirimPesan(pertanyaan);
            }}
          />
        )}
      </div>

      {/* Area input pesan. */}
      <footer className="shrink-0 border-t border-neutral-100 bg-white p-3">
        <InputChat
          value={conversation.draft}
          onChange={(draft) => ubahDraft(key, draft)}
          onSend={(nilai) => {
            void kirimPesan(nilai);
          }}
          isLoading={isPending || !isHydrated}
        />

        <p className="mt-2 text-center text-[9px] leading-4 text-neutral-400">
          <T>
            {
              "Jawaban AI dapat keliru. Pastikan kembali informasi penting pada detail produk."
            }
          </T>
        </p>
      </footer>
    </dialog>
  );
}

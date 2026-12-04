"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Bot,
  Sparkles,
  X,
} from "lucide-react";

import { useKirimPesanEza } from "@/features/ai-chat/ai-chat.hooks";

import type {
  AiChatRequest,
  AiHistoryMessage,
  AiMode,
  AiUiMessage,
} from "@/features/ai-chat/ai-chat.types";

import { InputChat } from "./input-chat";

import { PesanChat } from "./pesan-chat";

import { SaranPertanyaan } from "./saran-pertanyaan";

// Properti panel Eza.
interface PanelEzaProps {
  readonly mode: AiMode;
  readonly productSlug?: string;
  readonly productName?: string;
  readonly onClose: () => void;
}

// Menentukan salam pembuka sesuai mode.
function buatSalamPembuka(
  mode: AiMode,
  productName?: string,
): string {
  if (mode === "spesifikasi") {
    return `Halo! Aku Eza, asisten spesifikasi Zugocam. Aku siap membantu menjelaskan produk ${productName || "ini"}. Apa yang ingin kamu ketahui?`;
  }

  return "Halo! Aku Eza, asisten pencarian Zugocam. Aku bisa membantu menemukan kamera, lensa, dan perlengkapan fotografi yang sesuai dengan kebutuhanmu.";
}

// Panel chat utama Eza.
export function PanelEza({
  mode,
  productSlug,
  productName,
  onClose,
}: PanelEzaProps) {
  const [draft, setDraft] = useState("");

  const [messages, setMessages] = useState<
    AiUiMessage[]
  >(() => [
    {
      id: "welcome",
      role: "assistant",
      content: buatSalamPembuka(
        mode,
        productName,
      ),
    },
  ]);

  const mutation = useKirimPesanEza();

  const bottomRef = useRef<HTMLDivElement | null>(
    null,
  );

  // Mengikuti pesan terbaru pada percakapan.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, mutation.isPending]);

  // Mengirim pesan ke backend.
  async function kirimPesan(
    nilai: string,
  ): Promise<void> {
    const message = nilai.trim();

    if (
      message.length < 3 ||
      mutation.isPending
    ) {
      return;
    }

    // Mengambil riwayat percakapan sebelumnya.
    const history: AiHistoryMessage[] =
      messages
        .filter(
          (item) => item.id !== "welcome",
        )
        .slice(-10)
        .map((item) => ({
          role: item.role,
          content: item.content,
        }));

    // Menampilkan pesan pengguna lebih dahulu.
    const pesanPengguna: AiUiMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: message,
    };

    setMessages((current) => [
      ...current,
      pesanPengguna,
    ]);

    setDraft("");

    // Membuat payload sesuai mode percakapan.
    const payload: AiChatRequest = {
      mode,
      message,
      history,

      ...(mode === "spesifikasi" && productSlug
        ? { productSlug }
        : {}),
    };

    try {
      const response =
        await mutation.mutateAsync(payload);

      // Menambahkan jawaban Eza beserta produk terkait.
      const pesanAsisten: AiUiMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.data.answer,
        products: response.data.products,
      };

      setMessages((current) => [
        ...current,
        pesanAsisten,
      ]);
    } catch (error) {
      // Memberikan pesan aman ketika request gagal.
      const pesanError =
        error instanceof Error
          ? error.message
          : "Maaf, Eza belum dapat merespons. Silakan coba kembali.";

      setMessages((current) => [
        ...current,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: pesanError,
        },
      ]);
    }
  }

  return (
    <dialog
      open
      aria-modal="false"
      aria-label="Asisten AI Eza"
      className="fixed bottom-24 right-4 z-60 m-0 flex h-[min(680px,calc(100dvh-8rem))] w-[min(410px,calc(100vw-2rem))] max-w-none flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white p-0 shadow-2xl sm:right-6"
    >
      {/* Header panel. */}
      <header className="flex items-center justify-between border-b border-neutral-100 bg-neutral-950 px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-yellow-400 text-neutral-950">
            <Bot className="size-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold">
                Eza
              </h2>

              <span className="rounded-full bg-yellow-400/15 px-2 py-0.5 text-[9px] font-bold text-yellow-300">
                AI ASSISTANT
              </span>
            </div>

            <p className="mt-1 text-[10px] text-neutral-400">
              {mode === "pencarian"
                ? "Asisten pencarian produk"
                : "Asisten spesifikasi produk"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Eza"
          className="flex size-9 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-800 hover:text-white"
        >
          <X className="size-5" />
        </button>
      </header>

      {/* Area percakapan. */}
      <div
        aria-live="polite"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-white p-4"
      >
        <div className="flex items-center justify-center gap-2 text-[10px] text-neutral-400">
          <Sparkles className="size-3.5 text-yellow-500" />

          <span>
            Percakapan dengan Eza
          </span>
        </div>

        {messages.map((message) => (
          <PesanChat
            key={message.id}
            message={message}
          />
        ))}

        {mutation.isPending && (
          <div className="flex items-center gap-2 rounded-xl bg-neutral-100 px-3 py-3 text-xs text-neutral-500">
            <span className="flex gap-1">
              <span className="size-1.5 animate-bounce rounded-full bg-yellow-500" />
              <span className="size-1.5 animate-bounce rounded-full bg-yellow-500 [animation-delay:120ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-yellow-500 [animation-delay:240ms]" />
            </span>

            <span>
              Eza sedang berpikir...
            </span>
          </div>
        )}

        {messages.length === 1 &&
          !mutation.isPending && (
            <SaranPertanyaan
              mode={mode}
              onSelect={(pertanyaan) => {
                void kirimPesan(pertanyaan);
              }}
            />
          )}

        <div ref={bottomRef} />
      </div>

      {/* Area input pesan. */}
      <footer className="border-t border-neutral-100 bg-white p-3">
        <InputChat
          value={draft}
          onChange={setDraft}
          onSend={(nilai) => {
            void kirimPesan(nilai);
          }}
          isLoading={mutation.isPending}
        />

        <p className="mt-2 text-center text-[9px] leading-4 text-neutral-400">
          Jawaban AI dapat keliru. Pastikan kembali informasi
          penting pada detail produk.
        </p>
      </footer>
    </dialog>
  );
}

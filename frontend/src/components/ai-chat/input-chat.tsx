"use client";
import { useBahasa } from "@/i18n/language.store";

import type { KeyboardEvent, SubmitEvent } from "react";

import { LoaderCircle, Send } from "lucide-react";

// Properti input percakapan.
interface InputChatProps {
  readonly value: string;
  readonly isLoading: boolean;
  readonly onChange: (value: string) => void;
  readonly onSend: (value: string) => void;
}

// Formulir input untuk mengirim pesan ke Eza.
export function InputChat({
  value,
  isLoading,
  onChange,
  onSend,
}: InputChatProps) {
  const { t } = useBahasa();

  // Mengirim pesan melalui formulir.
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    onSend(value);
  }

  // Enter mengirim pesan, Shift + Enter membuat baris baru.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      onSend(value);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-2 focus-within:border-yellow-400"
    >
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t("Tulis pertanyaanmu...")}
        aria-label={t("Pesan untuk Eza")}
        rows={1}
        maxLength={1500}
        disabled={isLoading}
        className="max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm leading-5 text-neutral-900 outline-none placeholder:text-neutral-400 disabled:opacity-60"
      />

      <button
        type="submit"
        disabled={isLoading || value.trim().length < 3}
        aria-label={t("Kirim pesan")}
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-yellow-400 text-neutral-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
      </button>
    </form>
  );
}

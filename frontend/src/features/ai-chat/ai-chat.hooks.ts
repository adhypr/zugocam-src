import { useMutation } from "@tanstack/react-query";

import { kirimPesanEza } from "./ai-chat.api";

import type {
  AiChatRequest,
} from "./ai-chat.types";

// Hook untuk mengirim pesan ke Eza.
export function useKirimPesanEza() {
  return useMutation({
    mutationFn: (payload: AiChatRequest) =>
      kirimPesanEza(payload),

    retry: false,
  });
}

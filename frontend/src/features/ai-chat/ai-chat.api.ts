import { apiClient } from "@/lib/api-client";

import type {
  AiChatRequest,
  AiChatResponse,
} from "./ai-chat.types";

// Mengirim pesan pengguna ke asisten Eza.
export async function kirimPesanEza(
  payload: AiChatRequest,
): Promise<AiChatResponse> {
  return apiClient.post<AiChatResponse>(
    "/ai/chat",
    payload,
  );
}

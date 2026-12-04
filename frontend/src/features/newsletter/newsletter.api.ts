import { apiClient } from "@/lib/api-client";

import type {
  LanggananNewsletterInput,
  LanggananNewsletterResponse,
} from "./newsletter.types";

// Mengirim pendaftaran newsletter ke backend.
export async function langgananNewsletter(
  payload: LanggananNewsletterInput,
): Promise<LanggananNewsletterResponse> {
  return apiClient.post<LanggananNewsletterResponse>(
    "/newsletter",
    payload,
  );
}

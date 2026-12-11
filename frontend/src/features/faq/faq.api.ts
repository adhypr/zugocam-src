import { apiClient, apiRequest } from "@/lib/api-client";
import type { DaftarFaqResponse, Faq, InputFaq, StatusFaq } from "./faq.types";

export function ambilFaqAdmin(
  page: number,
  q: string,
  status: StatusFaq | "ALL",
) {
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (q.trim()) params.set("q", q.trim());
  if (status !== "ALL") params.set("status", status);
  return apiClient.get<DaftarFaqResponse>(`/admin/faqs?${params}`);
}
export function simpanFaq(id: string | null, input: InputFaq) {
  return id
    ? apiClient.patch<{ data: Faq }>(
        `/admin/faqs/${encodeURIComponent(id)}`,
        input,
      )
    : apiClient.post<{ data: Faq }>("/admin/faqs", input);
}
export async function ambilFaqPublik(signal?: AbortSignal): Promise<Faq[]> {
  const faqs: Faq[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const response = await apiRequest<DaftarFaqResponse>(
      `/faqs?limit=50&sort=urutan&page=${page}`,
      signal ? { signal } : {},
    );
    faqs.push(...response.data.faqs);
    totalPages = response.meta.pagination.totalPages;
    page++;
  } while (page <= totalPages);
  return faqs;
}

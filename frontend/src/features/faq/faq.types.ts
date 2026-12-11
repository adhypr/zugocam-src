export type StatusFaq = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  sortOrder: number;
  status: StatusFaq;
}
export type InputFaq = Omit<Faq, "id">;
export interface DaftarFaqResponse {
  data: { faqs: Faq[] };
  meta: { pagination: { page: number; totalPages: number; total: number } };
}

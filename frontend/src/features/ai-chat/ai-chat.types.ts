// Mode percakapan Eza.
export type AiMode =
  | "pencarian"
  | "spesifikasi";

// Peran pesan percakapan.
export type AiMessageRole =
  | "user"
  | "assistant";

// Satu pesan dalam riwayat percakapan.
export interface AiHistoryMessage {
  role: AiMessageRole;
  content: string;
}

// Payload untuk mengirim pesan ke backend.
export interface AiChatRequest {
  mode: AiMode;
  message: string;
  history: AiHistoryMessage[];
  productSlug?: string;
}

// Informasi kategori produk.
export interface AiProductCategory {
  name: string;
  slug: string;
}

// Produk yang bisa direkomendasikan Eza.
export interface AiProductCard {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  description: string | null;
  price: string;
  stock: number;
  imageUrl: string | null;
  specifications: unknown;
  category: AiProductCategory;
}

// Data jawaban percakapan.
export interface AiChatResult {
  mode: AiMode;
  answer: string;
  products: AiProductCard[];
}

// Bentuk respons API AI.
export interface AiChatResponse {
  success: boolean;
  message: string;
  data: AiChatResult;
}

// Pesan untuk kebutuhan tampilan komponen chat.
export interface AiUiMessage {
  id: string;
  role: AiMessageRole;
  content: string;
  products?: AiProductCard[];
}

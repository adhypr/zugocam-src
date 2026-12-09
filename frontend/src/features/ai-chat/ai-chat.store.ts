"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { StateStorage } from "zustand/middleware";
import { z } from "zod";

import type { AiHistoryMessage, AiMode, AiUiMessage } from "./ai-chat.types";

const BATAS_PESAN = 50;
const BATAS_PERCAKAPAN = 20;

interface PercakapanEza {
  messages: AiUiMessage[];
  draft: string;
}

export const PERCAKAPAN_KOSONG: PercakapanEza = { messages: [], draft: "" };

interface PercakapanEzaState {
  sessions: Record<string, PercakapanEza>;
  pending: Record<string, string | undefined>;
  isHydrated: boolean;
  ubahDraft: (key: string, draft: string) => void;
  mulaiKirim: (
    key: string,
    message: string,
  ) => {
    requestId: string;
    history: AiHistoryMessage[];
  } | null;
  selesaiKirim: (key: string, requestId: string, message: AiUiMessage) => void;
  mulaiBaru: (key: string) => void;
}

const produkSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  sku: z.string(),
  brand: z.string().nullable(),
  description: z.string().nullable(),
  price: z.string(),
  stock: z.number(),
  imageUrl: z.string().nullable(),
  specifications: z.unknown(),
  category: z.object({ name: z.string(), slug: z.string() }),
});

const pesanSchema = z
  .object({
    id: z.string(),
    role: z.enum(["user", "assistant"]),
    content: z.string(),
    products: z.array(produkSchema).optional(),
  })
  .transform(({ products, ...message }): AiUiMessage => ({
    ...message,
    ...(products === undefined ? {} : { products }),
  }));

const penyimpananSchema = z.object({
  sessions: z.record(
    z.string(),
    z.object({
      messages: z.array(pesanSchema).max(BATAS_PESAN),
      draft: z.string().max(1500),
    }),
  ),
});

// Browser yang menolak storage tetap dapat memakai chat selama halaman terbuka.
const penyimpananBrowser: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Kuota/storage browser tidak boleh menggagalkan pengiriman pesan.
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // Penyimpanan mungkin dinonaktifkan oleh browser.
    }
  },
};

export function kunciPercakapanEza(mode: AiMode, productSlug?: string): string {
  return mode === "pencarian"
    ? "pencarian"
    : `spesifikasi:${productSlug ?? ""}`;
}

function simpanPercakapan(
  sessions: Record<string, PercakapanEza>,
  key: string,
  conversation: PercakapanEza,
): Record<string, PercakapanEza> {
  // Letakkan percakapan aktif terakhir agar sesi lama dapat dibatasi.
  return Object.fromEntries(
    [
      ...Object.entries(sessions).filter(([name]) => name !== key),
      [key, conversation],
    ].slice(-BATAS_PERCAKAPAN),
  );
}

export function buatStorePercakapanEza(
  storage: StateStorage = penyimpananBrowser,
) {
  const store = create<PercakapanEzaState>()(
    persist(
      (set, get) => ({
        sessions: {},
        pending: {},
        isHydrated: false,
        ubahDraft: (key, draft) => {
          const current = get().sessions[key] ?? PERCAKAPAN_KOSONG;
          set({
            sessions: simpanPercakapan(get().sessions, key, {
              ...current,
              draft: draft.slice(0, 1500),
            }),
          });
        },
        mulaiKirim: (key, nilai) => {
          const message = nilai.trim();
          if (
            !get().isHydrated ||
            get().pending[key] ||
            message.length < 3 ||
            message.length > 1500
          ) {
            return null;
          }

          const current = get().sessions[key] ?? PERCAKAPAN_KOSONG;
          const requestId = crypto.randomUUID();
          const history: AiHistoryMessage[] = current.messages
            .filter((item) => !item.id.startsWith("error-"))
            .slice(-10)
            .map(({ role, content }) => ({
              role,
              content: content.slice(0, 2000),
            }));

          set({
            sessions: simpanPercakapan(get().sessions, key, {
              draft: "",
              messages: [
                ...current.messages,
                {
                  id: `user-${requestId}`,
                  role: "user",
                  content: message,
                } satisfies AiUiMessage,
              ].slice(-BATAS_PESAN),
            }),
            pending: { ...get().pending, [key]: requestId },
          });

          return { requestId, history };
        },
        selesaiKirim: (key, requestId, message) => {
          // Balasan request lama tidak boleh masuk ke percakapan yang sudah direset.
          if (get().pending[key] !== requestId) return;
          const current = get().sessions[key];
          const pending = { ...get().pending };
          delete pending[key];
          set({
            pending,
            ...(current
              ? {
                  sessions: simpanPercakapan(get().sessions, key, {
                    ...current,
                    messages: [...current.messages, message].slice(
                      -BATAS_PESAN,
                    ),
                  }),
                }
              : {}),
          });
        },
        mulaiBaru: (key) => {
          const sessions = { ...get().sessions };
          const pending = { ...get().pending };
          delete sessions[key];
          delete pending[key];
          set({ sessions, pending });
        },
      }),
      {
        name: "zugocam-eza-chat-v1",
        storage: createJSONStorage(() => storage),
        skipHydration: true,
        // Request aktif hanya hidup di memori, bukan dilanjutkan setelah refresh.
        partialize: ({ sessions }) => ({ sessions }),
        merge: (persisted, current) => {
          const result = penyimpananSchema.safeParse(persisted);
          return {
            ...current,
            sessions: result.success
              ? Object.fromEntries(
                  Object.entries(result.data.sessions).slice(-BATAS_PERCAKAPAN),
                )
              : {},
          };
        },
        onRehydrateStorage: () => () => {
          store.setState({ isHydrated: true });
        },
      },
    ),
  );

  return store;
}

export const usePercakapanEzaStore = buatStorePercakapanEza();

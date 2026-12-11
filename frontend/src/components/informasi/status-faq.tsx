"use client";
import { T } from "@/i18n/text";
export function StatusFaq({
  isPending,
  error,
  kosong,
  onRetry,
}: {
  readonly isPending: boolean;
  readonly error: Error | null;
  readonly kosong: boolean;
  readonly onRetry: () => void;
}) {
  if (!isPending && !error && !kosong) return null;
  return (
    <div
      role="status"
      className="border border-[#E5E7EB] bg-white p-5 text-sm text-[#525252]"
    >
      <T>
        {isPending
          ? "Memuat FAQ..."
          : error
            ? "FAQ belum dapat dimuat. Silakan coba lagi."
            : "Belum ada FAQ yang dipublikasikan."}
      </T>
      {error && (
        <button
          type="button"
          onClick={onRetry}
          className="ml-3 font-bold underline"
        >
          <T>{"Coba Lagi"}</T>
        </button>
      )}
    </div>
  );
}

"use client";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";
import { ambilFaqAdmin, simpanFaq } from "@/features/faq/faq.api";
import { faqKeys } from "@/features/faq/faq.hooks";
import type { Faq, InputFaq, StatusFaq } from "@/features/faq/faq.types";

const AWAL: InputFaq = {
  question: "",
  answer: "",
  category: null,
  sortOrder: 0,
  status: "DRAFT",
};
const labelStatus = {
  DRAFT: "Draft",
  PUBLISHED: "Dipublikasikan",
  ARCHIVED: "Diarsipkan",
};
const inputClass =
  "mt-1 block w-full border border-[#D4D4D4] bg-white p-3 text-sm focus:border-[#171717] focus:outline-none";
export function TabFaqAdmin() {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFaq | "ALL">("ALL");
  const [editor, setEditor] = useState<{
    id: string | null;
    input: InputFaq;
  } | null>(null);
  const [errorSimpan, setErrorSimpan] = useState("");
  const [konfirmasi, setKonfirmasi] = useState(false);
  const daftar = useQuery({
    queryKey: [...faqKeys.all, "admin", page, q, status],
    queryFn: () => ambilFaqAdmin(page, q, status),
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: InputFaq }) =>
      simpanFaq(id, input),
    onSuccess: async () => {
      setEditor(null);
      setErrorSimpan("");
      setKonfirmasi(false);
      await client.invalidateQueries({ queryKey: faqKeys.all });
      toast.success("FAQ berhasil disimpan.");
    },
    onError: (error: Error) => setErrorSimpan(error.message),
  });
  function buka(faq?: Faq) {
    setEditor({
      id: faq?.id ?? null,
      input: faq
        ? {
            question: faq.question,
            answer: faq.answer,
            category: faq.category,
            sortOrder: faq.sortOrder,
            status: faq.status,
          }
        : { ...AWAL },
    });
    setErrorSimpan("");
    setKonfirmasi(false);
  }
  function ubah(patch: Partial<InputFaq>) {
    setEditor((prev) =>
      prev ? { ...prev, input: { ...prev.input, ...patch } } : prev,
    );
    setKonfirmasi(false);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || mutation.isPending) return;
    const input = {
      ...editor.input,
      question: editor.input.question.trim(),
      answer: editor.input.answer.trim(),
      category: editor.input.category?.trim() || null,
    };
    if (
      !input.question ||
      !input.answer ||
      !Number.isSafeInteger(input.sortOrder) ||
      input.sortOrder < 0 ||
      input.sortOrder > 1000000
    ) {
      setErrorSimpan("Pertanyaan, jawaban, dan urutan FAQ wajib valid.");
      return;
    }
    if (input.status === "PUBLISHED" && !konfirmasi) {
      setKonfirmasi(true);
      return;
    }
    mutation.mutate({ id: editor.id, input });
  }
  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <IkonZugocam nama="artikel" ukuran={40} />
          <div>
            <h2 className="text-lg font-black">Kelola FAQ</h2>
            <p className="text-xs text-[#737373]">
              FAQ berstatus Dipublikasikan tampil di /faq dan pusat bantuan
              pembeli.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={mutation.isPending}
          onClick={() => buka()}
          className="border border-[#171717] bg-[#FFD400] px-4 py-3 text-xs font-black disabled:opacity-50"
        >
          Tambah FAQ
        </button>
      </header>
      {editor && (
        <form
          onSubmit={submit}
          className="space-y-4 border-2 border-[#171717] bg-white p-5"
        >
          <h3 className="font-black">{editor.id ? "Edit FAQ" : "FAQ Baru"}</h3>
          <fieldset
            disabled={mutation.isPending}
            className="space-y-4 disabled:opacity-60"
          >
            <label className="block text-xs font-bold">
              Pertanyaan
              <input
                required
                maxLength={500}
                value={editor.input.question}
                onChange={(e) => ubah({ question: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="block text-xs font-bold">
              Jawaban
              <textarea
                required
                maxLength={20000}
                rows={6}
                value={editor.input.answer}
                onChange={(e) => ubah({ answer: e.target.value })}
                className={inputClass}
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-xs font-bold">
                Kategori
                <input
                  maxLength={100}
                  placeholder="UMUM"
                  value={editor.input.category ?? ""}
                  onChange={(e) => ubah({ category: e.target.value })}
                  className={inputClass}
                />
                <span className="mt-1 block font-normal text-[#737373]">
                  Kosong ditampilkan sebagai Umum.
                </span>
              </label>
              <label className="text-xs font-bold">
                Urutan tampilan
                <input
                  required
                  type="number"
                  min={0}
                  max={1000000}
                  step={1}
                  value={editor.input.sortOrder}
                  onChange={(e) => ubah({ sortOrder: Number(e.target.value) })}
                  className={inputClass}
                />
              </label>
              <label className="text-xs font-bold">
                Status
                <select
                  value={editor.input.status}
                  onChange={(e) =>
                    ubah({ status: e.target.value as StatusFaq })
                  }
                  className={inputClass}
                >
                  {Object.entries(labelStatus).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {errorSimpan && (
              <p role="alert" className="text-sm text-red-700">
                {errorSimpan}
              </p>
            )}
            {konfirmasi && (
              <p
                role="status"
                className="border border-amber-300 bg-amber-50 p-3 text-sm"
              >
                Perubahan ini akan tampil kepada pembeli. Periksa pertanyaan dan
                jawaban, lalu konfirmasi publikasi.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="border border-[#171717] bg-[#FFD400] px-4 py-2 text-xs font-black"
              >
                {mutation.isPending
                  ? "Menyimpan..."
                  : konfirmasi
                    ? "Konfirmasi & Publikasikan"
                    : "Simpan FAQ"}
              </button>
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="border px-4 py-2 text-xs font-bold"
              >
                Batal
              </button>
            </div>
          </fieldset>
        </form>
      )}
      <div className="flex flex-wrap gap-3 border bg-white p-4">
        <label className="flex-1 text-xs font-bold">
          Cari FAQ
          <input
            type="search"
            maxLength={100}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
        </label>
        <label className="text-xs font-bold">
          Filter status
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as StatusFaq | "ALL");
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="ALL">Semua status</option>
            {Object.entries(labelStatus).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {daftar.isPending ? (
        <p role="status">Memuat FAQ...</p>
      ) : daftar.isError ? (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <p>{daftar.error.message}</p>
          <button
            type="button"
            onClick={() => void daftar.refetch()}
            className="mt-2 font-bold underline"
          >
            Coba Lagi
          </button>
        </div>
      ) : (
        <>
          {daftar.data.data.faqs.length === 0 && (
            <p className="border bg-white p-6 text-sm">
              Belum ada FAQ yang sesuai filter. Tambahkan FAQ baru atau ubah
              filter.
            </p>
          )}
          <div className="space-y-3">
            {daftar.data.data.faqs.map((faq) => (
              <article
                key={faq.id}
                className="border border-[#171717] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[#737373]">
                      {faq.category || "Umum"} · Urutan {faq.sortOrder} ·{" "}
                      {labelStatus[faq.status]}
                    </p>
                    <h3 className="mt-2 break-words font-bold">
                      {faq.question}
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={mutation.isPending}
                    onClick={() => buka(faq)}
                    className="shrink-0 border px-3 py-2 text-xs font-bold disabled:opacity-50"
                  >
                    Edit FAQ
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-wrap break-words text-sm text-[#525252]">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              disabled={page <= 1 || daftar.isFetching}
              onClick={() => setPage((p) => p - 1)}
              className="border bg-white px-3 py-2 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <span>
              Halaman {page} /{" "}
              {Math.max(1, daftar.data.meta.pagination.totalPages)}
            </span>
            <button
              type="button"
              disabled={
                page >= daftar.data.meta.pagination.totalPages ||
                daftar.isFetching
              }
              onClick={() => setPage((p) => p + 1)}
              className="border bg-white px-3 py-2 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </>
      )}
    </section>
  );
}

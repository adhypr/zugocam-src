import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { FAQ_KATEGORI } from "@/features/informasi/bantuan.data";
import { ambilFaqPublik } from "./faq.api";

export const faqKeys = { all: ["faqs"] as const };
export function useFaqPublik() {
  const query = useQuery({
    queryKey: [...faqKeys.all, "publik"],
    queryFn: ({ signal }) => ambilFaqPublik(signal),
    staleTime: 0,
    refetchOnMount: "always",
  });
  const daftar = useMemo(
    () =>
      (query.data ?? []).map((faq) => ({
        ...faq,
        category: faq.category || "UMUM",
      })),
    [query.data],
  );
  const kategori = useMemo(
    () =>
      [...new Set(daftar.map((faq) => faq.category))].map((value) => {
        const bawaan = FAQ_KATEGORI.find((item) => item.value === value);
        return {
          value,
          label: bawaan?.label ?? value,
          shortLabel: bawaan?.shortLabel ?? value,
        };
      }),
    [daftar],
  );
  const labelMap = useMemo(
    () =>
      Object.fromEntries(
        kategori.map((item) => [item.value, item.label]),
      ) as Record<string, string>,
    [kategori],
  );
  return { query, daftar, kategori, labelMap };
}

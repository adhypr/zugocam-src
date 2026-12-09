"use client";

import type { ReactNode } from "react";
import { useBahasa } from "./language.store";

// Bisa dipakai dari Server Components tanpa mengubah halaman menjadi Client Component.
export function T({ children }: { children: ReactNode }) {
  const { t } = useBahasa();
  return typeof children === "string" ? t(children) : children;
}

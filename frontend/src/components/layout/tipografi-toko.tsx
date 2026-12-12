"use client";

import type { CSSProperties, ReactNode } from "react";
import { usePengaturanPublik } from "@/features/pengaturan/pengaturan.hooks";
import { normalisasiSkalaFont } from "@/features/pengaturan/tipografi";

/** Scope tersendiri menjaga ukuran dashboard dan breakpoint tetap independen. */
export function SkalaFont({
  children,
  scale,
}: {
  readonly children: ReactNode;
  readonly scale?: number | undefined;
}) {
  const normalized = normalisasiSkalaFont(scale);
  const style = { "--zugocam-font-scale": normalized / 100 } as CSSProperties;
  return (
    <div className="tipografi-toko" data-font-scale={normalized} style={style}>
      {children}
    </div>
  );
}

export function TipografiToko({ children }: { readonly children: ReactNode }) {
  const settings = usePengaturanPublik();
  return <SkalaFont scale={settings.data?.fontScale}>{children}</SkalaFont>;
}

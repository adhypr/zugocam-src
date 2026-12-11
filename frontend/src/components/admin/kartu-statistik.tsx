"use client";
import { IkonZugocam } from "@/components/ui/ikon-zugocam";

import type { NamaIkonZugocam } from "@/components/ui/ikon-zugocam";

import type { LucideIcon } from "lucide-react";

interface KartuStatistikProps {
  readonly title: string;
  readonly value: string;
  readonly description: string;
  readonly icon: LucideIcon;
  readonly illustration?: NamaIkonZugocam;
}

export function KartuStatistik({
  title,
  value,
  description,
  icon: Icon,
  illustration,
}: KartuStatistikProps) {
  return (
    <article className="rounded-none border border-[#171717] bg-white p-4 shadow-[4px_4px_0px_0px_#171717] transition-transform hover:-translate-y-0.5 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-black uppercase tracking-wider text-[#525252]">
            {title}
          </p>

          <p className="mt-2 truncate text-2xl font-black tracking-tight tabular-nums text-[#171717]">
            {value}
          </p>
        </div>

        <div
          className={
            illustration
              ? "flex size-12 shrink-0 items-center justify-center"
              : "flex size-10 shrink-0 items-center justify-center rounded-none border border-[#171717] bg-[#FFD400] text-[#171717]"
          }
        >
          {illustration ? (
            <IkonZugocam nama={illustration} ukuran={48} />
          ) : (
            <Icon className="size-5 stroke-[2.25]" />
          )}
        </div>
      </div>

      <p className="mt-3 border-t border-[#E5E7EB] pt-2.5 text-[11px] font-medium text-[#737373]">
        {description}
      </p>
    </article>
  );
}

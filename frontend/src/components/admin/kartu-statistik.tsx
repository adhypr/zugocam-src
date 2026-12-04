"use client";

import type {
  LucideIcon,
} from "lucide-react";

import {
  ArrowUpRight,
} from "lucide-react";

// Properti kartu statistik.
interface KartuStatistikProps {
  readonly title: string;
  readonly value: string;
  readonly description: string;
  readonly icon: LucideIcon;
}

// Kartu statistik ringkasan.
export function KartuStatistik({
  title,
  value,
  description,
  icon: Icon,
}: KartuStatistikProps) {
  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-neutral-500">
            {title}
          </p>

          <p className="mt-3 text-2xl font-extrabold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
            {value}
          </p>
        </div>

        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-yellow-100 text-yellow-800">
          <Icon className="size-5" />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-3">
        <p className="text-[10px] leading-5 text-neutral-400">
          {description}
        </p>

        <ArrowUpRight className="size-4 text-neutral-300" />
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { useCountUp } from "@/hooks/useCountUp";
import { cx } from "@/lib/cx";

export function SummaryTile({
  label,
  value,
  tone,
  href,
}: {
  label: string;
  value: number;
  tone: "red" | "yellow" | "blue";
  href: string;
}) {
  const shown = useCountUp(value);

  return (
    <Link
      href={href}
      className={cx("stat-tile block px-2.5 py-3 sm:px-4 sm:py-4", `tone-${tone}`)}
    >
      <span className="block font-mono text-[9px] uppercase leading-tight tracking-[0.12em]">
        {label}
      </span>
      <span
        className={
          value === 0
            ? "mt-1.5 block text-[clamp(1.65rem,6vw,2.35rem)] font-normal leading-none tabular-nums"
            : "mt-1.5 block text-[clamp(1.65rem,6vw,2.35rem)] font-semibold leading-none tabular-nums"
        }
      >
        {shown}
      </span>
      <span className="ticket-divider mt-3 block" style={{ opacity: value === 0 ? 0.55 : 1 }} />
    </Link>
  );
}

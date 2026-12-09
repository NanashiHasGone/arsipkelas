"use client";

import { useArsip } from "@/hooks/useArsip";
import { getCountdown, getDeadlineStatus } from "@/lib/deadline";
import { cx } from "@/lib/cx";

const toneClass = {
  overdue: "border-[color:var(--red)] bg-paper text-[var(--red)]",
  today: "border-[color:var(--yellow)] bg-[var(--yellow)] text-[var(--on-yellow)]",
  soon: "border-[color:var(--yellow)] bg-[var(--yellow-soft)] text-ink",
  safe: "border-line bg-paper text-muted",
} as const;

export function DeadlineBadge({
  tenggat,
  showCountdown = true,
}: {
  tenggat: string;
  showCountdown?: boolean;
}) {
  const { now } = useArsip();
  const status = getDeadlineStatus(tenggat, now);
  const showCountdownText = showCountdown && status.tone !== "overdue";

  return (
    <span
      className={cx(
        "stamp inline-flex flex-wrap items-center gap-1 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
        toneClass[status.tone],
      )}
    >
      <span>{status.code}</span>
      {showCountdownText ? (
        <>
          <span aria-hidden="true">·</span>
          <span className="normal-case tracking-normal">{getCountdown(tenggat, now)}</span>
        </>
      ) : null}
    </span>
  );
}

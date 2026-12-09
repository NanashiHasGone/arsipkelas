import type { ReactNode } from "react";

export function SectionTitle({
  title,
  count,
  action,
}: {
  title: string;
  count?: number | string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2">
      <h2 className="flex min-w-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink">
        <span aria-hidden="true" className="h-2.5 w-1 shrink-0 bg-accent" />
        <span className="truncate">
          {title}
          {count !== undefined ? <span className="text-muted"> · {count}</span> : null}
        </span>
      </h2>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

import type { ReactNode } from "react";

export function PageTitle({
  title,
  description,
  meta,
  action,
}: {
  title: string;
  description?: string;
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
      <div className="min-w-0">
        {meta ? <p className="mono-label text-[var(--accent)]">{meta}</p> : null}
        <h1 className="mt-1 text-[clamp(1.45rem,4vw,1.9rem)] font-semibold leading-tight tracking-tight">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

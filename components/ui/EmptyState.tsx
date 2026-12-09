import type { ReactNode } from "react";

function SlipStack() {
  return (
    <svg
      viewBox="0 0 120 88"
      aria-hidden="true"
      className="mx-auto mb-4 h-20 w-[120px]"
      fill="none"
    >
      <rect
        x="16"
        y="26"
        width="72"
        height="46"
        rx="1"
        fill="var(--surface)"
        stroke="var(--strong)"
        strokeWidth="1.5"
        transform="rotate(-6 52 49)"
      />
      <rect
        x="28"
        y="16"
        width="72"
        height="46"
        rx="1"
        fill="var(--paper)"
        stroke="var(--strong)"
        strokeWidth="1.5"
        transform="rotate(3 64 39)"
      />
      <path d="M40 30h44" stroke="var(--red)" strokeWidth="5" strokeLinecap="square" />
      <path d="M40 41h32" stroke="var(--line)" strokeWidth="3" strokeLinecap="square" />
      <path d="M40 49h24" stroke="var(--line)" strokeWidth="3" strokeLinecap="square" />
      <circle cx="91" cy="52" r="9" fill="var(--yellow)" stroke="var(--strong)" strokeWidth="1.5" />
      <path d="M87 52l3 3 5-6" stroke="var(--on-yellow)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-line px-5 py-10 text-center">
      <SlipStack />
      <p className="text-base font-semibold">{title}</p>
      {description ? (
        <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}

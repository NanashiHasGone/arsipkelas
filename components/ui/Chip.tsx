"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";

export function Chip({
  children,
  onRemove,
  removeLabel,
}: {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  return (
    <span className="inline-flex min-h-[28px] items-center gap-1 border border-line bg-surface pl-2 pr-0.5 text-xs">
      <span className="max-w-[13rem] truncate">{children}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={removeLabel ?? "Hapus filter"}
          className="grid h-6 w-6 place-items-center text-muted hover:text-ink"
        >
          <X size={12} aria-hidden />
        </button>
      ) : null}
    </span>
  );
}

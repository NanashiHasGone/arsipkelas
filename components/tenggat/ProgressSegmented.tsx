"use client";

import type { StatusPengerjaan } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/constants";
import { useArsip } from "@/hooks/useArsip";
import { useToast } from "@/hooks/useToast";
import { cx } from "@/lib/cx";

const STATUSES: StatusPengerjaan[] = ["belum", "selesai"];

export function ProgressSegmented({
  entryId,
  value,
}: {
  entryId: string;
  value: StatusPengerjaan;
}) {
  const { setStatus } = useArsip();
  const { showToast } = useToast();

  return (
    <div
      role="group"
      aria-label="Status pengerjaan"
      className="grid grid-cols-2 gap-0.5 border border-line bg-surface p-0.5"
    >
      {STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={value === status}
          onClick={() => {
            if (value === status) return;
            setStatus(entryId, status);
            showToast(`Status: ${STATUS_LABEL[status]}.`, "success");
          }}
          className={cx(
            "min-h-[32px] border px-2 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors duration-150",
            value === status
              ? status === "selesai"
                ? "border-[color:var(--green)] bg-[var(--green)] text-[var(--on-green)] shadow-[1px_1px_0_var(--strong)]"
                : "border-strong bg-ink text-paper shadow-[1px_1px_0_var(--accent)]"
              : "border-transparent text-muted hover:bg-paper hover:text-ink",
          )}
        >
          {STATUS_LABEL[status]}
        </button>
      ))}
    </div>
  );
}

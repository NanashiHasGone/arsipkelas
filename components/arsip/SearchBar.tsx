"use client";

import { Search, X } from "lucide-react";

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Cari materi atau tugas",
  autoFocus = false,
  large = false,
  onColoredPanel = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  large?: boolean;
  onColoredPanel?: boolean;
}) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
      className="relative"
    >
      <Search
        size={large ? 20 : 17}
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Cari arsip"
        autoFocus={autoFocus}
        className={
          onColoredPanel
            ? "min-h-[52px] w-full border-[1.5px] border-strong bg-paper pl-10 pr-10 text-[15px] text-ink placeholder:text-faint shadow-[3px_3px_0_var(--strong)] focus:border-accent"
            : large
              ? "min-h-[48px] w-full border border-line bg-paper pl-10 pr-10 text-[15px] text-ink placeholder:text-faint focus:border-ink"
              : "min-h-[42px] w-full border border-line bg-paper pl-9 pr-9 text-sm text-ink placeholder:text-faint focus:border-ink"
        }
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Hapus kata kunci"
          className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-muted hover:text-ink"
        >
          <X size={15} aria-hidden />
        </button>
      ) : null}
    </form>
  );
}

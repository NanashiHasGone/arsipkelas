"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useRole } from "@/hooks/useRole";
import { cx } from "@/lib/cx";
import { NAV_ITEMS, isNavActive } from "./nav-items";

/** Hamburger menu pinned to the far right of the header. */
export function MenuButton() {
  const pathname = usePathname();
  const { peran, isReady } = useRole();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const items = NAV_ITEMS.filter(
    (item) => !item.managerOnly || (isReady && peran === "pengelola"),
  );

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Tutup menu" : "Buka menu"}
        aria-expanded={open}
        aria-controls="menu-utama"
        className="grid h-11 w-11 shrink-0 place-items-center border border-line bg-paper text-ink transition-colors duration-150 hover:border-strong"
      >
        {open ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
      </button>

      {open ? (
        <div
          id="menu-utama"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-60 border border-strong bg-paper shadow-[4px_4px_0_var(--strong)]"
        >
          <p className="border-b border-line px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            Menu
          </p>
          <ul className="p-1.5">
            {items.map((item) => {
              const active = isNavActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cx(
                      "flex min-h-[42px] items-center gap-2.5 border px-2.5 text-sm transition-colors duration-150",
                      active
                        ? "border-strong bg-ink font-medium text-paper"
                        : "border-transparent text-ink hover:bg-surface",
                    )}
                  >
                    <Icon size={16} aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole } from "@/hooks/useRole";
import { cx } from "@/lib/cx";
import { NAV_ITEMS, isNavActive } from "./nav-items";

export function BottomBar() {
  const pathname = usePathname();
  const { peran, isReady } = useRole();
  const items = NAV_ITEMS.filter(
    (item) => !item.managerOnly || (isReady && peran === "pengelola"),
  );

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper md:hidden"
    >
      <ul className={cx("grid", items.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
        {items.map((item) => {
          const active = isNavActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href} className="px-1 py-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex min-h-[54px] flex-col items-center justify-center gap-1 border text-[10px] transition-colors duration-150",
                  active
                    ? "border-strong bg-ink text-paper shadow-[2px_2px_0_var(--accent)]"
                    : "border-transparent text-muted hover:bg-surface hover:text-ink",
                )}
              >
                <Icon size={18} aria-hidden />
                <span className="font-mono uppercase tracking-[0.06em]">{item.shortLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

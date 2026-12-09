"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole } from "@/hooks/useRole";
import { RoleSwitcher } from "@/components/pengelola/RoleSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { MenuButton } from "./MenuButton";
import { cx } from "@/lib/cx";
import { NAV_ITEMS, isNavActive } from "./nav-items";

export function SiteHeader() {
  const pathname = usePathname();
  const { peran, isReady } = useRole();
  const items = NAV_ITEMS.filter(
    (item) => !item.managerOnly || (isReady && peran === "pengelola"),
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="relative mx-auto flex h-14 w-full max-w-shell items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="text-[15px] font-semibold tracking-tight"
          aria-label="ArsipKelas, ke beranda"
        >
          ArsipKelas
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "inline-flex h-8 items-center border px-3 text-sm transition-colors duration-150",
                      active
                        ? "border-strong bg-ink font-medium text-paper"
                        : "border-transparent text-muted hover:bg-surface hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <RoleSwitcher />
          <MenuButton />
        </div>
      </div>
    </header>
  );
}

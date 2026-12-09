"use client";

import {
  Archive,
  BookOpen,
  CalendarClock,
  Home,
  Settings2,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  managerOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Beranda", shortLabel: "Beranda", icon: Home },
  { href: "/arsip", label: "Arsip", shortLabel: "Arsip", icon: Archive },
  { href: "/tenggat", label: "Tenggat", shortLabel: "Tenggat", icon: CalendarClock },
  { href: "/matkul", label: "Mata Kuliah", shortLabel: "Matkul", icon: BookOpen },
  {
    href: "/pengelola",
    label: "Pengelola",
    shortLabel: "Kelola",
    icon: Settings2,
    managerOnly: true,
  },
];

export function isNavActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

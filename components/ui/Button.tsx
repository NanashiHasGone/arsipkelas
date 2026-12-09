"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 border font-medium transition-[transform,box-shadow,background-color,color,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0";

const variants: Record<Variant, string> = {
  primary:
    "border-strong bg-ink text-paper shadow-[3px_3px_0_var(--accent)] hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_var(--accent)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
  secondary: "border-line bg-paper text-ink hover:border-strong hover:bg-surface",
  ghost: "border-transparent bg-transparent text-ink hover:bg-surface",
  danger: "border-accent bg-paper text-accent hover:border-accent hover:bg-accent hover:text-[var(--on-red)]",
};

const sizes: Record<Size, string> = {
  sm: "min-h-[34px] px-3 text-xs",
  md: "min-h-[42px] px-4 text-sm",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", className, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
});

"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, toggle } = useTheme();
  const isDark = resolved === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] text-[color:var(--shop-ink)] transition-[background-color,border-color,transform] duration-300 hover:bg-[color:var(--shop-surface-muted)] active:scale-95",
        className,
      )}
    >
      {isDark ? <Sun size={18} strokeWidth={1.75} /> : <Moon size={18} strokeWidth={1.75} />}
    </button>
  );
}

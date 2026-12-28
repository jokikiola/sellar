import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const primaryClassName =
  "inline-flex h-auto min-h-[50px] max-w-full cursor-pointer items-center justify-center gap-[10px] rounded-full border-0 bg-[color:var(--shop-accent)] px-5 py-[12px] text-center font-semibold text-[14px] tracking-[0.02em] leading-[1.25] text-[color:var(--shop-accent-contrast)] transition-[transform,background-color,box-shadow] duration-300 hover:bg-[color:var(--shop-accent-strong)] hover:shadow-[0_14px_34px_rgba(26,75,142,0.28)] active:scale-[0.98] sm:h-[50px] sm:shrink-0 sm:px-7 sm:text-[15px] sm:whitespace-nowrap";

const outlineClassName =
  "inline-flex h-auto min-h-[50px] max-w-full cursor-pointer items-center justify-center gap-[10px] rounded-full border border-solid border-[color:var(--shop-line)] bg-[color:var(--shop-surface)] px-5 py-[12px] text-center font-semibold text-[14px] tracking-[0.02em] leading-[1.25] text-[color:var(--shop-ink)] transition-[transform,background-color,border-color,color] duration-300 hover:border-[color:var(--shop-ink)] hover:bg-[color:var(--shop-surface-muted)] active:scale-[0.98] sm:h-[50px] sm:shrink-0 sm:px-7 sm:text-[15px] sm:whitespace-nowrap";

type CtaButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "outline";
};

export function CtaButton({
  variant = "primary",
  className,
  type = "button",
  ...props
}: CtaButtonProps) {
  return (
    <button
      type={type}
      className={cn(variant === "outline" ? outlineClassName : primaryClassName, className)}
      {...props}
    />
  );
}

type CtaLinkProps = ComponentProps<"a"> & {
  variant?: "primary" | "outline";
};

export function CtaLink({ variant = "primary", className, ...props }: CtaLinkProps) {
  return (
    <a
      className={cn(variant === "outline" ? outlineClassName : primaryClassName, className)}
      {...props}
    />
  );
}

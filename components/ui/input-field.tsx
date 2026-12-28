import type { ComponentProps, ReactNode } from "react";
import { AtIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

type InputFieldProps = ComponentProps<"input"> & {
  label: string;
  icon?: ReactNode;
};

export function InputField({
  label,
  id,
  className,
  icon,
  ...props
}: InputFieldProps) {
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <label className="flex w-full flex-col items-start gap-2" htmlFor={fieldId}>
      <span className="font-semibold text-[14px] tracking-[0.01em] leading-[normal] text-[color:var(--shop-ink)]">
        {label}
      </span>
      <span className="relative block w-full">
        <input
          id={fieldId}
          className={cn(
            "h-[52px] w-full rounded-[14px] border border-solid border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 font-normal text-[15px] leading-[normal] text-[color:var(--shop-ink)] outline-none transition-colors placeholder:text-[color:var(--shop-muted)] focus:border-[color:var(--shop-accent)] focus:bg-[color:var(--shop-surface)]",
            icon ? "pr-[44px]" : null,
            className,
          )}
          {...props}
        />
        {icon ? (
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[color:var(--shop-muted)]">
            {icon}
          </span>
        ) : null}
      </span>
    </label>
  );
}

type IconFieldProps = ComponentProps<"input"> & {
  label: string;
  icon?: ReactNode;
};

export function IconInputField({
  label,
  id,
  className,
  icon,
  ...props
}: IconFieldProps) {
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <label className="flex w-full flex-col items-start gap-2" htmlFor={fieldId}>
      <span className="font-semibold text-[13.5px] leading-[normal] text-[color:var(--shop-ink)]">
        {label}
      </span>
      <span className="relative block w-full">
        <input
          id={fieldId}
          className={cn(
            "h-[48px] w-full rounded-[12px] border border-solid border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 pr-10 font-normal text-[14px] leading-[normal] text-[color:var(--shop-ink)] outline-none transition-colors placeholder:text-[color:var(--shop-muted)] focus:border-[color:var(--shop-accent)] focus:bg-[color:var(--shop-surface)]",
            className,
          )}
          {...props}
        />
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[color:var(--shop-muted)]">
          {icon ?? <AtIcon size={18} />}
        </span>
      </span>
    </label>
  );
}

type TextAreaFieldProps = ComponentProps<"textarea"> & {
  label: string;
  icon?: ReactNode;
};

export function TextAreaField({
  label,
  id,
  className,
  icon,
  ...props
}: TextAreaFieldProps) {
  const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <label className="flex w-full flex-col items-start gap-2" htmlFor={fieldId}>
      <span className="font-semibold text-[14px] tracking-[0.01em] leading-[normal] text-[color:var(--shop-ink)]">
        {label}
      </span>
      <span className="relative block w-full">
        <textarea
          id={fieldId}
          className={cn(
            "h-[136px] w-full resize-none rounded-[14px] border border-solid border-[color:var(--shop-line)] bg-[color:var(--shop-bg)] px-4 py-3.5 font-normal text-[15px] leading-[1.55] text-[color:var(--shop-ink)] outline-none transition-colors placeholder:text-[color:var(--shop-muted)] focus:border-[color:var(--shop-accent)] focus:bg-[color:var(--shop-surface)]",
            icon ? "pr-[44px]" : null,
            className,
          )}
          {...props}
        />
        {icon ? (
          <span className="pointer-events-none absolute top-4 right-4 text-[color:var(--shop-muted)]">
            {icon}
          </span>
        ) : null}
      </span>
    </label>
  );
}

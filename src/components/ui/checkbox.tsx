"use client";

import { Check } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/cn";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  readonly label?: React.ReactNode;
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly containerClassName?: string;
  readonly ref?: React.Ref<HTMLInputElement>;
}

export function Checkbox({
  label,
  checked,
  onCheckedChange,
  disabled = false,
  className,
  containerClassName,
  id,
  ref,
  ...props
}: CheckboxProps) {
  const generatedId = React.useId();
  const checkboxId = id ?? generatedId;

  return (
    <label
      htmlFor={checkboxId}
      className={cn(
        "inline-flex select-none items-start gap-2.5 text-sm leading-snug text-foreground transition-opacity",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        containerClassName,
      )}
    >
      <input
        ref={ref}
        id={checkboxId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="peer sr-only"
        {...props}
      />
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition-all",
          checked
            ? "border-primary bg-primary text-primary-foreground"
            : "border-input bg-card text-transparent",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-1",
          className,
        )}
      >
        {checked ? <Check className="size-3 stroke-[2.5]" aria-hidden="true" /> : null}
      </span>
      {label ? <span className="min-w-0">{label}</span> : null}
    </label>
  );
}

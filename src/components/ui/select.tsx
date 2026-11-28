import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  ref?: React.Ref<HTMLSelectElement>;
}

export function Select({
  className,
  containerClassName,
  label,
  error,
  helperText,
  id,
  required,
  children,
  ref,
  ...props
}: SelectProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;
  const feedbackId = `${selectId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  const selectElement = (
    <select
      ref={ref}
      id={selectId}
      required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={hasFeedback ? feedbackId : undefined}
      className={cn(
        "flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
        error && "border-destructive focus-visible:ring-destructive",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );

  if (!label && !hasFeedback) {
    return selectElement;
  }

  return (
    <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
      {label ? (
        <Label htmlFor={selectId}>
          {label}
          {required ? (
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
      ) : null}
      {selectElement}
      {error ? (
        <p id={feedbackId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : helperText ? (
        <p id={feedbackId} className="text-xs text-muted-foreground">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export type SelectOptionProps = React.OptionHTMLAttributes<HTMLOptionElement>;

export function SelectOption({ ...props }: SelectOptionProps) {
  return <option {...props} />;
}

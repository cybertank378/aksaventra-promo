import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  ref?: React.Ref<HTMLInputElement>;
}

export function Input({
  className,
  containerClassName,
  type = "text",
  label,
  error,
  helperText,
  id,
  required,
  ref,
  ...props
}: InputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const feedbackId = `${inputId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  const inputElement = (
    <input
      ref={ref}
      id={inputId}
      type={type}
      required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={hasFeedback ? feedbackId : undefined}
      className={cn(
        "flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
        error && "border-destructive focus-visible:ring-destructive",
        className,
      )}
      {...props}
    />
  );

  if (!label && !hasFeedback) {
    return inputElement;
  }

  return (
    <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
      {label ? (
        <Label htmlFor={inputId}>
          {label}
          {required ? (
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
      ) : null}
      {inputElement}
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

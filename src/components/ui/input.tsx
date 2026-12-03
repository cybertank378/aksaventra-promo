import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  inputSize?: "default" | "lg";
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  onRightAdornmentClick?: () => void;
  rightAdornmentLabel?: string;
  success?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

export function Input({
  className,
  containerClassName,
  type = "text",
  label,
  error,
  helperText,
  inputSize = "default",
  leftAdornment,
  rightAdornment,
  onRightAdornmentClick,
  rightAdornmentLabel,
  success = false,
  id,
  required,
  ref,
  ...props
}: InputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const feedbackId = `${inputId}-feedback`;
  const hasFeedback = Boolean(error || helperText);
  const hasAdornments = Boolean(leftAdornment || rightAdornment);

  const rawInput = (
    <input
      ref={ref}
      id={inputId}
      type={type}
      required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={hasFeedback ? feedbackId : undefined}
      className={cn(
        "flex w-full rounded-xl border border-input bg-card text-sm text-foreground shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
        inputSize === "lg" ? "h-12 px-3.5 py-2.5" : "h-10 rounded-lg px-3 py-2",
        leftAdornment && "pl-10",
        rightAdornment && "pr-10",
        success && !error && "border-success focus-visible:ring-success",
        error && "border-destructive focus-visible:ring-destructive",
        className,
      )}
      {...props}
    />
  );

  const inputElement = hasAdornments ? (
    <div className="relative flex w-full items-center">
      {leftAdornment ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 flex items-center text-muted-foreground"
        >
          {leftAdornment}
        </span>
      ) : null}
      {rawInput}
      {rightAdornment ? (
        onRightAdornmentClick ? (
          <button
            type="button"
            onClick={onRightAdornmentClick}
            aria-label={rightAdornmentLabel ?? "Ubah tampilan kolom"}
            className="absolute right-2.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {rightAdornment}
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 flex items-center text-muted-foreground"
          >
            {rightAdornment}
          </span>
        )
      ) : null}
    </div>
  ) : (
    rawInput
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

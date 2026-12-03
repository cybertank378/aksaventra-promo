import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/cn";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  ref?: React.Ref<HTMLTextAreaElement>;
}

export function Textarea({
  className,
  containerClassName,
  label,
  error,
  helperText,
  id,
  required,
  ref,
  ...props
}: TextareaProps) {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;
  const feedbackId = `${textareaId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  const textareaElement = (
    <textarea
      ref={ref}
      id={textareaId}
      required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={hasFeedback ? feedbackId : undefined}
      className={cn(
        "flex min-h-24 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60",
        error && "border-destructive focus-visible:ring-destructive",
        className,
      )}
      {...props}
    />
  );

  if (!label && !hasFeedback) {
    return textareaElement;
  }

  return (
    <div className={cn("flex w-full flex-col gap-1.5", containerClassName)}>
      {label ? (
        <Label htmlFor={textareaId}>
          {label}
          {required ? (
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
      ) : null}
      {textareaElement}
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

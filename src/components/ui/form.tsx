import type * as React from "react";
import { cn } from "@/lib/cn";

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  ref?: React.Ref<HTMLFormElement>;
}

export function Form({ className, ref, ...props }: FormProps) {
  return <form ref={ref} className={cn("space-y-4", className)} {...props} />;
}

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<HTMLDivElement>;
}

export function FormField({ className, ref, ...props }: FormFieldProps) {
  return <div ref={ref} className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

export interface FormMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  tone?: "error" | "helper" | "success";
  ref?: React.Ref<HTMLParagraphElement>;
}

export function FormMessage({ tone = "error", className, ref, ...props }: FormMessageProps) {
  return (
    <p
      ref={ref}
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "text-xs font-medium",
        tone === "error" && "text-destructive",
        tone === "helper" && "text-muted-foreground",
        tone === "success" && "text-success-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

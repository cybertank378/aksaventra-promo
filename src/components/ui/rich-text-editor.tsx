"use client";

import { Code2, Eye, PencilLine, ShieldCheck } from "lucide-react";
import dynamic from "next/dynamic";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { cn } from "@/lib/cn";

const DynamicTiptapClient = dynamic(
  () => import("@/components/ui/tiptap-client").then((mod) => mod.TiptapClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-44 items-center justify-center rounded-xl border border-border bg-surface-secondary px-4 py-8 text-xs text-muted-foreground">
        Memuat Tiptap Rich Text Editor...
      </div>
    ),
  },
);

export interface RichTextEditorProps {
  readonly id?: string;
  readonly label?: string;
  readonly value: string;
  readonly onChange: (nextValue: string) => void;
  readonly placeholder?: string;
  readonly error?: string;
  readonly helperText?: string;
  readonly required?: boolean;
  readonly minRows?: number;
  readonly testId?: string;
  readonly className?: string;
}

type EditorMode = "wysiwyg" | "source" | "preview";

/**
 * Atomic Rich Text Editor for Aksaventra Admin Console.
 * Uses pure-JS Tiptap (`@tiptap/react`) loaded dynamically (`ssr: false`)
 * with zero WASM binaries, zero external cloud editor SDKs, and React AST preview.
 */
export function RichTextEditor({
  id,
  label,
  value,
  onChange,
  placeholder = "Tulis konten dan gunakan toolbar Tiptap untuk format tebal, miring, subjudul, daftar, atau tautan...",
  error,
  helperText,
  required,
  minRows = 4,
  testId,
  className,
}: RichTextEditorProps) {
  const generatedId = React.useId();
  const editorId = id ?? generatedId;
  const feedbackId = `${editorId}-feedback`;
  const [mode, setMode] = React.useState<EditorMode>("wysiwyg");

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label ? (
          <Label htmlFor={editorId}>
            {label}
            {required ? (
              <span className="ml-1 text-destructive" aria-hidden="true">
                *
              </span>
            ) : null}
          </Label>
        ) : (
          <span />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden items-center gap-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            <ShieldCheck className="size-3 text-success" aria-hidden="true" />
            Tiptap Pure-JS · Tanpa WASM
          </span>

          <div className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                "h-7 rounded-md px-2 text-xs",
                mode === "wysiwyg"
                  ? "bg-card text-foreground shadow-2xs hover:bg-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
              onClick={() => setMode("wysiwyg")}
            >
              <PencilLine className="size-3" aria-hidden="true" />
              Editor
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                "h-7 rounded-md px-2 text-xs",
                mode === "source"
                  ? "bg-card text-foreground shadow-2xs hover:bg-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
              onClick={() => setMode("source")}
            >
              <Code2 className="size-3" aria-hidden="true" />
              Sumber
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={cn(
                "h-7 rounded-md px-2 text-xs",
                mode === "preview"
                  ? "bg-card text-foreground shadow-2xs hover:bg-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
              onClick={() => setMode("preview")}
            >
              <Eye className="size-3" aria-hidden="true" />
              Pratinjau
            </Button>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden rounded-xl border border-input bg-card shadow-xs transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
          error && "border-destructive focus-within:ring-destructive",
        )}
      >
        {mode === "wysiwyg" ? (
          <DynamicTiptapClient
            id={editorId}
            value={value}
            placeholder={placeholder}
            ariaLabel={label}
            ariaInvalid={Boolean(error)}
            ariaDescribedBy={error || helperText ? feedbackId : undefined}
            minHeightPx={Math.max(150, minRows * 38)}
            testId={testId}
            onChange={onChange}
          />
        ) : mode === "source" ? (
          <textarea
            id={editorId}
            rows={minRows}
            required={required}
            value={value}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? feedbackId : undefined}
            data-testid={testId}
            onChange={(event) => onChange(event.target.value)}
            className="flex min-h-36 w-full resize-y bg-card px-3.5 py-3 font-mono text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        ) : (
          <div
            className="min-h-36 bg-card px-4 py-3.5"
            data-testid={testId ? `${testId}-preview` : undefined}
          >
            {value.trim().length > 0 ? (
              <RichTextContent content={value} />
            ) : (
              <p className="text-xs italic text-muted-foreground">
                Belum ada konten untuk ditampilkan pada pratinjau.
              </p>
            )}
          </div>
        )}
      </div>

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

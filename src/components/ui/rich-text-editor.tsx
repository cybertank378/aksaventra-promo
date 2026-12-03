"use client";

import {
  Bold,
  Code,
  Eye,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  PencilLine,
  Sparkles,
} from "lucide-react";
import dynamic from "next/dynamic";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { useTheme } from "@/components/ui/theme-provider";
import { cn } from "@/lib/cn";

const DynamicEddyterClient = dynamic(
  () => import("@/components/ui/eddyter-client").then((mod) => mod.EddyterClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-48 items-center justify-center rounded-xl border border-border bg-surface-secondary px-4 py-8 text-xs text-muted-foreground">
        Memuat Eddyter Rich Text Editor...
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

/**
 * Atomic Rich Text Editor for Aksaventra Admin Console.
 * Uses the official Eddyter WYSIWYG SDK (`eddyter`) whenever `NEXT_PUBLIC_EDDYTER_API_KEY`
 * is configured, and gracefully falls back to an offline XSS-safe rich text editor if
 * the license key is absent or verification fails.
 */
export function RichTextEditor({
  id,
  label,
  value,
  onChange,
  placeholder = "Tulis konten dan gunakan tombol toolbar untuk format tebal, miring, daftar, atau tautan...",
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
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const { theme } = useTheme();

  const eddyterApiKey = (process.env.NEXT_PUBLIC_EDDYTER_API_KEY ?? "").trim();
  const [eddyterAuthError, setEddyterAuthError] = React.useState<string | null>(null);
  const [useFallbackEditor, setUseFallbackEditor] = React.useState<boolean>(false);
  const [mode, setMode] = React.useState<"write" | "preview">("write");

  const shouldRenderEddyter = eddyterApiKey.length > 0 && !useFallbackEditor && !eddyterAuthError;

  const applyWrapFormat = React.useCallback(
    (prefix: string, suffix: string, fallbackText: string) => {
      const textarea = textareaRef.current;
      if (!textarea) {
        onChange(`${value}${prefix}${fallbackText}${suffix}`);
        return;
      }

      const start = textarea.selectionStart ?? value.length;
      const end = textarea.selectionEnd ?? value.length;
      const selected = value.slice(start, end) || fallbackText;
      const next = `${value.slice(0, start)}${prefix}${selected}${suffix}${value.slice(end)}`;
      onChange(next);

      window.requestAnimationFrame(() => {
        textarea.focus();
        const cursorStart = start + prefix.length;
        textarea.setSelectionRange(cursorStart, cursorStart + selected.length);
      });
    },
    [onChange, value],
  );

  const applyLinePrefix = React.useCallback(
    (linePrefix: string, fallbackText: string) => {
      const textarea = textareaRef.current;
      if (!textarea) {
        onChange(`${value}\n${linePrefix}${fallbackText}`.trimStart());
        return;
      }

      const start = textarea.selectionStart ?? value.length;
      const end = textarea.selectionEnd ?? value.length;
      const selected = value.slice(start, end) || fallbackText;
      const formatted = selected
        .split("\n")
        .map((line) => `${linePrefix}${line}`)
        .join("\n");
      const leadingNewline = start > 0 && value[start - 1] !== "\n" ? "\n" : "";
      const next = `${value.slice(0, start)}${leadingNewline}${formatted}${value.slice(end)}`;
      onChange(next);

      window.requestAnimationFrame(() => {
        textarea.focus();
      });
    },
    [onChange, value],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.ctrlKey || event.metaKey) {
      if (event.key.toLowerCase() === "b") {
        event.preventDefault();
        applyWrapFormat("**", "**", "teks tebal");
      } else if (event.key.toLowerCase() === "i") {
        event.preventDefault();
        applyWrapFormat("*", "*", "teks miring");
      }
    }
  };

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor={editorId}>
            {label}
            {required ? (
              <span className="ml-1 text-destructive" aria-hidden="true">
                *
              </span>
            ) : null}
          </Label>
          {eddyterApiKey.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setEddyterAuthError(null);
                setUseFallbackEditor((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary-text hover:underline"
            >
              <Sparkles className="size-3" aria-hidden="true" />
              {shouldRenderEddyter ? "Gunakan Mode Teks Mentah" : "Kembali ke Eddyter WYSIWYG"}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
              <Sparkles className="size-3 text-primary-text" aria-hidden="true" />
              Eddyter SDK siap (set NEXT_PUBLIC_EDDYTER_API_KEY)
            </span>
          )}
        </div>
      ) : null}

      {shouldRenderEddyter ? (
        <div
          className={cn(
            "overflow-hidden rounded-xl border border-input bg-card shadow-xs",
            error && "border-destructive",
          )}
        >
          <DynamicEddyterClient
            apiKey={eddyterApiKey}
            value={value}
            darkMode={theme === "dark"}
            minHeightPx={Math.max(180, minRows * 48)}
            testId={testId}
            onChange={onChange}
            onAuthError={(authMsg) => setEddyterAuthError(authMsg)}
          />
          <textarea
            id={editorId}
            value={value}
            readOnly
            tabIndex={-1}
            aria-hidden="true"
            data-testid={testId}
            className="sr-only"
          />
        </div>
      ) : (
        <div
          className={cn(
            "overflow-hidden rounded-xl border border-input bg-card shadow-xs transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
            error && "border-destructive focus-within:ring-destructive",
          )}
        >
          {eddyterAuthError ? (
            <div
              role="status"
              className="border-b border-border bg-warning-subtle px-3 py-1.5 text-xs text-warning-subtle-foreground"
            >
              Verifikasi lisensi Eddyter gagal ({eddyterAuthError}). Beralih otomatis ke editor
              lokal agar konten tetap dapat disimpan.
            </div>
          ) : null}

          <div
            role="toolbar"
            aria-label="Toolbar Rich Text Editor"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary px-2.5 py-2"
          >
            <div className="flex flex-wrap items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Format tebal (Ctrl+B)"
                title="Tebal (Ctrl+B)"
                disabled={mode === "preview"}
                onClick={() => applyWrapFormat("**", "**", "teks tebal")}
              >
                <Bold className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Format miring (Ctrl+I)"
                title="Miring (Ctrl+I)"
                disabled={mode === "preview"}
                onClick={() => applyWrapFormat("*", "*", "teks miring")}
              >
                <Italic className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Subjudul"
                title="Subjudul"
                disabled={mode === "preview"}
                onClick={() => applyLinePrefix("## ", "Subjudul Bagian")}
              >
                <Heading2 className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Daftar poin"
                title="Daftar Poin"
                disabled={mode === "preview"}
                onClick={() => applyLinePrefix("- ", "Poin keunggulan")}
              >
                <List className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Daftar bernomor"
                title="Daftar Bernomor"
                disabled={mode === "preview"}
                onClick={() => applyLinePrefix("1. ", "Langkah implementasi")}
              >
                <ListOrdered className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Sisipkan sorotan kode"
                title="Sorotan Kode"
                disabled={mode === "preview"}
                onClick={() => applyWrapFormat("`", "`", "kode")}
              >
                <Code className="size-3.5" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Sisipkan tautan aman"
                title="Sisipkan Tautan"
                disabled={mode === "preview"}
                onClick={() => applyWrapFormat("[", "](/harga)", "Lihat Paket")}
              >
                <Link2 className="size-3.5" aria-hidden="true" />
              </Button>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={cn(
                  "h-7 rounded-md px-2.5 text-xs",
                  mode === "write"
                    ? "bg-card text-foreground shadow-2xs hover:bg-card"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => setMode("write")}
              >
                <PencilLine className="size-3" aria-hidden="true" />
                Edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className={cn(
                  "h-7 rounded-md px-2.5 text-xs",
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

          {mode === "write" ? (
            <textarea
              ref={textareaRef}
              id={editorId}
              rows={minRows}
              required={required}
              value={value}
              placeholder={placeholder}
              aria-invalid={error ? true : undefined}
              aria-describedby={error || helperText ? feedbackId : undefined}
              data-testid={testId}
              onKeyDown={handleKeyDown}
              onChange={(event) => onChange(event.target.value)}
              className="flex min-h-28 w-full resize-y bg-card px-3.5 py-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          ) : (
            <div
              className="min-h-28 bg-card px-4 py-3.5"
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
      )}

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

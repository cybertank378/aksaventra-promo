"use client";

import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isSafeHref, toRichTextInitialHtml } from "@/components/ui/rich-text-format";

export interface TiptapClientProps {
  readonly id?: string;
  readonly value: string;
  readonly placeholder?: string;
  readonly ariaLabel?: string;
  readonly ariaInvalid?: boolean;
  readonly ariaDescribedBy?: string;
  readonly minHeightPx?: number;
  readonly testId?: string;
  readonly onChange: (html: string) => void;
}

/**
 * Isolated pure-JS Tiptap (ProseMirror) client WYSIWYG editor.
 * Runs 100% locally with zero WebAssembly binaries and zero external cloud calls
 * (ISO/IEC 27001 Annex A.8.26 / A.8.28).
 */
export function TiptapClient({
  id,
  value,
  placeholder = "Tulis konten di sini...",
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  minHeightPx = 180,
  testId,
  onChange,
}: TiptapClientProps) {
  const lastEmittedValueRef = React.useRef<string>(value);
  const [linkPopoverOpen, setLinkPopoverOpen] = React.useState(false);
  const [linkUrl, setLinkUrl] = React.useState("");
  const [linkError, setLinkError] = React.useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: false,
        underline: false,
        heading: {
          levels: [2, 3],
        },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: false,
        linkOnPaste: true,
        protocols: ["http", "https"],
        isAllowedUri: (url) => isSafeHref(url),
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: toRichTextInitialHtml(value),
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        ...(testId ? { "data-testid": testId } : {}),
        ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
        ...(ariaInvalid ? { "aria-invalid": "true" } : {}),
        ...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {}),
        role: "textbox",
        "aria-multiline": "true",
        class: "tiptap-aksaventra-prose focus:outline-none",
        style: `min-height: ${minHeightPx}px`,
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const nextHtml = currentEditor.isEmpty ? "" : currentEditor.getHTML();
      lastEmittedValueRef.current = nextHtml;
      onChange(nextHtml);
    },
  });

  React.useEffect(() => {
    if (!editor) {
      return;
    }
    if (value === lastEmittedValueRef.current) {
      return;
    }
    const targetHtml = toRichTextInitialHtml(value);
    if (editor.getHTML() !== targetHtml) {
      lastEmittedValueRef.current = value;
      editor.commands.setContent(targetHtml, { emitUpdate: false });
    }
  }, [editor, value]);

  const handleApplyLink = () => {
    if (!editor) {
      return;
    }
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      setLinkPopoverOpen(false);
      setLinkError(null);
      return;
    }
    if (!isSafeHref(trimmed)) {
      setLinkError("Gunakan tautan aman dengan awalan https://, http://, /, atau #.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
    setLinkPopoverOpen(false);
    setLinkUrl("");
    setLinkError(null);
  };

  if (!editor) {
    return (
      <div
        data-testid={testId ? `${testId}-loading` : undefined}
        style={{ minHeight: `${minHeightPx}px` }}
        className="flex items-center justify-center bg-card px-4 py-8 text-xs text-muted-foreground"
      >
        Memuat Tiptap Rich Text Editor...
      </div>
    );
  }

  return (
    <div
      data-testid={testId ? `${testId}-tiptap` : "tiptap-wrapper"}
      className="tiptap-aksaventra-host"
    >
      <div
        role="toolbar"
        aria-label="Toolbar Tiptap Rich Text Editor"
        className="flex flex-wrap items-center gap-1 border-b border-border bg-surface-secondary px-2.5 py-2"
      >
        <Button
          type="button"
          variant={editor.isActive("bold") ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Tebal (Ctrl+B)"
          aria-pressed={editor.isActive("bold")}
          title="Tebal (Ctrl+B)"
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("italic") ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Miring (Ctrl+I)"
          aria-pressed={editor.isActive("italic")}
          title="Miring (Ctrl+I)"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("underline") ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Garis bawah (Ctrl+U)"
          aria-pressed={editor.isActive("underline")}
          title="Garis Bawah (Ctrl+U)"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("heading", { level: 2 }) ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Subjudul H2"
          aria-pressed={editor.isActive("heading", { level: 2 })}
          title="Subjudul H2"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("heading", { level: 3 }) ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Subjudul H3"
          aria-pressed={editor.isActive("heading", { level: 3 })}
          title="Subjudul H3"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("bulletList") ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Daftar poin"
          aria-pressed={editor.isActive("bulletList")}
          title="Daftar Poin"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("orderedList") ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Daftar bernomor"
          aria-pressed={editor.isActive("orderedList")}
          title="Daftar Bernomor"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("blockquote") ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Kutipan"
          aria-pressed={editor.isActive("blockquote")}
          title="Kutipan"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("code") ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Sorotan kode"
          aria-pressed={editor.isActive("code")}
          title="Sorotan Kode"
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="size-3.5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant={editor.isActive("link") || linkPopoverOpen ? "secondary" : "ghost"}
          size="icon"
          className="size-8"
          aria-label="Sisipkan tautan aman"
          aria-pressed={editor.isActive("link") || linkPopoverOpen}
          title="Sisipkan Tautan Aman"
          onClick={() => {
            const currentHref = String(editor.getAttributes("link").href ?? "");
            setLinkUrl(currentHref);
            setLinkError(null);
            setLinkPopoverOpen((prev) => !prev);
          }}
        >
          <Link2 className="size-3.5" aria-hidden="true" />
        </Button>

        {editor.isActive("link") ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Hapus tautan"
            title="Hapus Tautan"
            onClick={() => editor.chain().focus().unsetLink().run()}
          >
            <Unlink className="size-3.5" aria-hidden="true" />
          </Button>
        ) : null}

        <div className="ml-auto flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Urungkan"
            title="Urungkan (Ctrl+Z)"
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 className="size-3.5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Ulangi"
            title="Ulangi (Ctrl+Shift+Z)"
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {linkPopoverOpen ? (
        <div className="flex flex-wrap items-end gap-2 border-b border-border bg-surface-secondary/70 px-3 py-2.5">
          <div className="min-w-48 flex-1">
            <Input
              type="url"
              value={linkUrl}
              onChange={(event) => {
                setLinkUrl(event.target.value);
                if (linkError) {
                  setLinkError(null);
                }
              }}
              error={linkError ?? undefined}
              placeholder="/harga atau https://aksaventra.sch.id"
              aria-label="URL tautan aman"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleApplyLink();
                }
              }}
            />
          </div>
          <Button type="button" size="sm" onClick={handleApplyLink}>
            Terapkan Tautan
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setLinkPopoverOpen(false);
              setLinkError(null);
            }}
          >
            Batal
          </Button>
        </div>
      ) : null}

      <div className="bg-card px-3.5 py-3">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

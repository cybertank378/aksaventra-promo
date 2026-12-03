"use client";

import "eddyter/style.css";
import { ConfigurableEditorWithAuth, defaultEditorConfig, EditorProvider } from "eddyter";
import * as React from "react";
import { toEddyterInitialHtml } from "@/components/ui/rich-text-format";

export interface EddyterClientProps {
  readonly apiKey: string;
  readonly value: string;
  readonly darkMode: boolean;
  readonly minHeightPx?: number;
  readonly testId?: string;
  readonly onChange: (html: string) => void;
  readonly onAuthError?: (message: string) => void;
}

/**
 * Isolated client-only wrapper for the Eddyter WYSIWYG SDK (`eddyter`).
 * Loaded dynamically with `{ ssr: false }` so public landing pages never pay the editor bundle cost.
 */
export function EddyterClient({
  apiKey,
  value,
  darkMode,
  minHeightPx = 220,
  testId,
  onChange,
  onAuthError,
}: EddyterClientProps) {
  const initialHtmlRef = React.useRef<string>(toEddyterInitialHtml(value));

  return (
    <div
      data-testid={testId ? `${testId}-eddyter` : "eddyter-wrapper"}
      className="eddyter-aksaventra-host"
      style={{ minHeight: `${minHeightPx}px` }}
    >
      <EditorProvider
        apiKey={apiKey}
        defaultFontFamilies={defaultEditorConfig.defaultFontFamilies}
        currentUser={{
          id: "cms-admin",
          name: "Admin Aksaventra",
        }}
      >
        <ConfigurableEditorWithAuth
          apiKey={apiKey}
          initialContent={initialHtmlRef.current}
          darkMode={darkMode}
          uiStyle="compact"
          toolbar={{ mode: "static" }}
          editor={{ maxHeight: "360px" }}
          onChange={(html) => onChange(html)}
          onAuthError={(error) => onAuthError?.(error)}
        />
      </EditorProvider>
    </div>
  );
}

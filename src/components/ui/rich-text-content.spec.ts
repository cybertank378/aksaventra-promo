import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { toEddyterInitialHtml } from "@/components/ui/rich-text-format";

describe("RichTextContent & Eddyter HTML AST Renderer (Triple A)", () => {
  describe("Positive Scenarios", () => {
    it("should render headings, bold, italic, inline code, lists, and safe internal links cleanly from Markdown", () => {
      // Arrange
      const markdown = [
        "## Keunggulan Aksaventra",
        "Mendukung **Cloud VPS** dan *Mini PC Hybrid* dengan mode `offline-first`.",
        "- Anti-Cheat aktif",
        "- Rekap nilai otomatis",
        "1. Siapkan bank soal",
        "2. Lihat [Paket Harga](/harga)",
      ].join("\n");

      // Act
      const html = renderToStaticMarkup(RichTextContent({ content: markdown }));

      // Assert
      expect(html).toContain("<h3");
      expect(html).toContain("Keunggulan Aksaventra");
      expect(html).toContain("<strong");
      expect(html).toContain("Cloud VPS");
      expect(html).toContain("<em");
      expect(html).toContain("Mini PC Hybrid");
      expect(html).toContain("<code");
      expect(html).toContain("offline-first");
      expect(html).toContain("<ul");
      expect(html).toContain("<ol");
      expect(html).toContain('href="/harga"');
      expect(html).toContain("Paket Harga");
    });

    it("should render Eddyter WYSIWYG HTML output safely via pure React AST nodes without dangerouslySetInnerHTML", () => {
      // Arrange
      const eddyterHtml = [
        '<p class="cteditor-paragraph" dir="ltr"><span>Satu ekosistem </span><strong>Cloud VPS</strong> dan <em>Mini PC Hybrid</em> <u>terenkripsi</u>.</p>',
        '<ul><li>Proctoring Aktif</li><li><a href="/harga">Lihat Paket</a></li></ul>',
        "<blockquote>Siap ujian tanpa internet publik.</blockquote>",
      ].join("");

      // Act
      const rendered = renderToStaticMarkup(RichTextContent({ content: eddyterHtml }));
      const initializedHtml = toEddyterInitialHtml("Mendukung **Cloud VPS** dan *Mini PC Hybrid*.");

      // Assert
      expect(rendered).toContain("<strong");
      expect(rendered).toContain("Cloud VPS");
      expect(rendered).toContain("<em");
      expect(rendered).toContain("Mini PC Hybrid");
      expect(rendered).toContain("<u");
      expect(rendered).toContain("terenkripsi");
      expect(rendered).toContain("<ul");
      expect(rendered).toContain('href="/harga"');
      expect(rendered).toContain("<blockquote");
      expect(initializedHtml).toContain("<strong>Cloud VPS</strong>");
      expect(initializedHtml).toContain("<em>Mini PC Hybrid</em>");
    });
  });

  describe("Negative Scenarios", () => {
    it("should never emit raw HTML script tags, event handlers, or executable javascript: links", () => {
      // Arrange
      const maliciousPlainPayload =
        'Halo <script>alert("xss")</script> dan [klik ini](javascript:alert(1)) atau <img src=x onerror=alert(1)>';
      const maliciousEddyterHtml =
        '<p onclick="alert(1)">Aman <script>evil()</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(1)">Tautan Bahaya</a></p>';

      // Act
      const plainHtml = renderToStaticMarkup(RichTextContent({ content: maliciousPlainPayload }));
      const eddyterRendered = renderToStaticMarkup(
        RichTextContent({ content: maliciousEddyterHtml }),
      );

      // Assert
      expect(plainHtml).not.toContain("<script>");
      expect(plainHtml).not.toContain("<img");
      expect(plainHtml).not.toContain('href="javascript:');
      expect(eddyterRendered).not.toContain("<script");
      expect(eddyterRendered).not.toContain("<iframe");
      expect(eddyterRendered).not.toContain("onclick");
      expect(eddyterRendered).not.toContain("javascript:");
      expect(eddyterRendered).toContain("Aman");
      expect(eddyterRendered).toContain("Tautan Bahaya");
    });
  });
});

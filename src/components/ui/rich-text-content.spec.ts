import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { isSafeHref, toRichTextInitialHtml } from "@/components/ui/rich-text-format";
import { buildContentSecurityPolicy } from "@/core/config/csp-policy";

describe("RichTextContent, Tiptap HTML AST & ISO/IEC 27001 WASM CSP Security (Triple A)", () => {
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

    it("should render Tiptap WYSIWYG HTML output safely via pure React AST nodes without dangerouslySetInnerHTML", () => {
      // Arrange
      const tiptapHtml = [
        "<p>Satu ekosistem <strong>Cloud VPS</strong> dan <em>Mini PC Hybrid</em> <u>terenkripsi</u>.</p>",
        '<ul><li><p>Proctoring Aktif</p></li><li><p><a href="/harga" rel="noopener noreferrer nofollow">Lihat Paket</a></p></li></ul>',
        "<blockquote><p>Siap ujian tanpa internet publik.</p></blockquote>",
      ].join("");

      // Act
      const rendered = renderToStaticMarkup(RichTextContent({ content: tiptapHtml }));
      const initializedHtml = toRichTextInitialHtml(
        "Mendukung **Cloud VPS** dan *Mini PC Hybrid*.",
      );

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

    it("should build strict production CSP that blocks WebAssembly execution and restricts connect-src to self", () => {
      // Arrange & Act
      const prodCsp = buildContentSecurityPolicy({ isDevelopment: false });
      const devCsp = buildContentSecurityPolicy({ isDevelopment: true });

      // Assert
      expect(prodCsp).toContain("object-src 'none'");
      expect(prodCsp).toContain("worker-src 'self'");
      expect(prodCsp).toContain("connect-src 'self'");
      expect(prodCsp).not.toContain("wasm-unsafe-eval");
      expect(prodCsp).not.toContain("unsafe-eval");
      expect(prodCsp).not.toContain("eddyter");
      expect(devCsp).not.toContain("wasm-unsafe-eval");
      expect(devCsp).toContain("connect-src 'self'");
    });
  });

  describe("Negative Scenarios", () => {
    it("should never emit raw HTML script tags, event handlers, or executable javascript/data links", () => {
      // Arrange
      const maliciousPlainPayload =
        'Halo <script>alert("xss")</script> dan [klik ini](javascript:alert(1)) atau <img src=x onerror=alert(1)>';
      const maliciousTiptapHtml =
        '<p onclick="alert(1)">Aman <script>evil()</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(1)">Tautan Bahaya</a></p>';

      // Act
      const plainHtml = renderToStaticMarkup(RichTextContent({ content: maliciousPlainPayload }));
      const tiptapRendered = renderToStaticMarkup(
        RichTextContent({ content: maliciousTiptapHtml }),
      );

      // Assert
      expect(plainHtml).not.toContain("<script>");
      expect(plainHtml).not.toContain("<img");
      expect(plainHtml).not.toContain('href="javascript:');
      expect(tiptapRendered).not.toContain("<script");
      expect(tiptapRendered).not.toContain("<iframe");
      expect(tiptapRendered).not.toContain("onclick");
      expect(tiptapRendered).not.toContain("javascript:");
      expect(tiptapRendered).toContain("Aman");
      expect(tiptapRendered).toContain("Tautan Bahaya");
      expect(isSafeHref("javascript:alert(1)")).toBe(false);
      expect(isSafeHref("data:text/html,<script>alert(1)</script>")).toBe(false);
      expect(isSafeHref("https://aksaventra.sch.id")).toBe(true);
    });
  });
});

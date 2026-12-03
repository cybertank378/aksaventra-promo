import type { Metadata, Viewport } from "next";
import type * as React from "react";
import { DocumentBody, DocumentHtml } from "@/components/ui/document";
import { ThemeProvider } from "@/components/ui/theme-provider";
import "@/styles/globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Aksaventra | Ekosistem Aplikasi Ujian & Digitalisasi Sekolah",
  description:
    "Platform promosi ekosistem aplikasi pendidikan Aksaventra (CBT Proctoring, Portable Exam Engine, Integrasi LMS), katalog jasa sekolah, dan paket harga transparan.",
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <DocumentHtml lang="id">
      <DocumentBody>
        <ThemeProvider>{children}</ThemeProvider>
      </DocumentBody>
    </DocumentHtml>
  );
}

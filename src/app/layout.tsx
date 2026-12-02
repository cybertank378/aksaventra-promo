import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import type * as React from "react";
import { DocumentBody, DocumentHtml } from "@/components/ui/document";
import "@/styles/globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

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
    <DocumentHtml lang="id" className={poppins.variable}>
      <DocumentBody>{children}</DocumentBody>
    </DocumentHtml>
  );
}

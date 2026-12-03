import type { Metadata } from "next";
import { ProductOverviewSection } from "@/sections/promotion/components/product-overview-section";

export const metadata: Metadata = {
  title: "Fitur Aplikasi | Aksaventra",
  description:
    "Eksplorasi detail modul Aksaventra CBT Proctoring, Portable Exam Engine offline-first, dan Aksaventra LMS Sync.",
};

export default function FeaturesPage() {
  return <ProductOverviewSection />;
}

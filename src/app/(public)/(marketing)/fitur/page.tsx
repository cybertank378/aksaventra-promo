import type { Metadata } from "next";
import { PromotionDetailSection } from "@/sections/promotion/pages/PromotionDetailSection";

export const metadata: Metadata = {
  title: "Fitur Aplikasi | Aksaventra",
  description:
    "Eksplorasi detail modul Aksaventra CBT Proctoring, Portable Exam Engine offline-first, dan Aksaventra LMS Sync.",
};

export default function FeaturesPage() {
  return <PromotionDetailSection />;
}

import type { Metadata } from "next";
import { PromotionHomeView } from "@/sections/promotion/components/promotion-home-view";

export const metadata: Metadata = {
  title: "Aksaventra | Ekosistem Ujian & Digitalisasi Sekolah",
  description:
    "Platform ujian sekolah serentak CBT Proctoring, Portable Exam Engine offline-first, dan integrasi Moodle LMS.",
};

export default function PublicHomePage() {
  return <PromotionHomeView />;
}

import type { Metadata } from "next";
import { PromotionServicesSection } from "@/sections/promotion/pages/PromotionServicesSection";

export const metadata: Metadata = {
  title: "Layanan Implementasi Sekolah | Aksaventra",
  description:
    "Katalog jasa instalasi server ujian, migrasi bank soal HOTS/AKM, pelatihan proktor, dan pendampingan IT sekolah.",
};

export default function ServicesPage() {
  return <PromotionServicesSection />;
}

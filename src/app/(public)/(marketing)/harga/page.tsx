import type { Metadata } from "next";
import { PricingComparisonSection } from "@/sections/promotion/components/pricing-comparison-section";

export const metadata: Metadata = {
  title: "Paket Harga & Lisensi | Aksaventra",
  description:
    "Perbandingan transparan paket lisensi tahunan Cloud VPS dan Mini PC Local Hybrid untuk Dana BOS & Komite Sekolah.",
};

export default function PricingPage() {
  return <PricingComparisonSection />;
}

"use client";

import { PromotionDetailView } from "@/sections/promotion/organisms/PromotionDetailView";
import { usePromotionContext } from "@/sections/promotion/pages/PromotionContext";

export function PromotionDetailSection() {
  const { catalog, getSiteContent, isLoading, openConsultation } = usePromotionContext();

  return (
    <PromotionDetailView
      products={catalog?.products ?? []}
      pageContent={getSiteContent("page-fitur")}
      isLoading={isLoading}
      onOpenInquiry={(topic) => openConsultation(topic)}
    />
  );
}

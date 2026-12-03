"use client";

import { PromotionPricingView } from "@/sections/promotion/organisms/PromotionPricingView";
import { usePromotionContext } from "@/sections/promotion/pages/PromotionContext";

export function PromotionPricingSection() {
  const { catalog, getSiteContent, isLoading, openConsultation } = usePromotionContext();

  return (
    <PromotionPricingView
      pricingPlans={catalog?.pricingPlans ?? []}
      pageContent={getSiteContent("page-harga")}
      isLoading={isLoading}
      onOpenInquiry={(topic) => openConsultation(topic, { requestType: "PARTNERSHIP" })}
    />
  );
}

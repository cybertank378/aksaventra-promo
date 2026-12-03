"use client";

import { PromotionView } from "@/sections/promotion/organisms/PromotionView";
import { usePromotionContext } from "@/sections/promotion/pages/PromotionContext";

export function PromotionSection() {
  const { catalog, getSiteContent, isLoading, openConsultation } = usePromotionContext();

  return (
    <PromotionView
      products={catalog?.products ?? []}
      featuredServices={(catalog?.services ?? []).slice(0, 3)}
      featuredPlans={(catalog?.pricingPlans ?? []).slice(0, 3)}
      hero={getSiteContent("home-hero")}
      featuresTeaser={getSiteContent("home-features-teaser")}
      servicesTeaser={getSiteContent("home-services-teaser")}
      pricingTeaser={getSiteContent("home-pricing-teaser")}
      ctaBanner={getSiteContent("home-cta-banner")}
      isLoading={isLoading}
      onOpenInquiry={(topic) => openConsultation(topic)}
    />
  );
}

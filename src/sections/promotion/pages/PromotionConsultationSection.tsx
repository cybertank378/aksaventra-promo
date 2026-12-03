"use client";

import { useMemo } from "react";
import type { InquiryRequestType } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import { PromotionConsultationView } from "@/sections/promotion/organisms/PromotionConsultationView";
import { usePromotionContext } from "@/sections/promotion/pages/PromotionContext";

export interface PromotionConsultationSectionProps {
  readonly initialTopic?: string;
  readonly initialRequestType?: InquiryRequestType;
  readonly initialPlanOrService?: string;
}

export function PromotionConsultationSection({
  initialTopic,
  initialRequestType = "DEMO",
  initialPlanOrService,
}: PromotionConsultationSectionProps) {
  const { catalog, submitInquiry } = usePromotionContext();

  const planOptions = useMemo(() => {
    const pricingNames = (catalog?.pricingPlans ?? []).map((plan) => plan.name);
    const serviceNames = (catalog?.services ?? []).map((service) => service.name);
    return [...pricingNames, ...serviceNames];
  }, [catalog]);

  return (
    <PromotionConsultationView
      initialTopic={initialTopic}
      initialRequestType={initialRequestType}
      initialPlanOrService={initialPlanOrService}
      planOptions={planOptions}
      onSubmitInquiry={submitInquiry}
    />
  );
}

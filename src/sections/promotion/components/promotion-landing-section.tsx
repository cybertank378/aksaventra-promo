"use client";

import { Box } from "@/components/ui/box";
import type { CatalogSnapshotDTO } from "@/modules/catalog/domain/catalog-snapshot";
import { HeroAksaventraSection } from "@/sections/promotion/components/hero-aksaventra-section";
import { PricingComparisonSection } from "@/sections/promotion/components/pricing-comparison-section";
import { ProductOverviewSection } from "@/sections/promotion/components/product-overview-section";
import { PromotionFooter } from "@/sections/promotion/components/promotion-footer";
import { PromotionNavbar } from "@/sections/promotion/components/promotion-navbar";
import { SchoolInquiryModal } from "@/sections/promotion/components/school-inquiry-modal";
import { SchoolServicesSection } from "@/sections/promotion/components/school-services-section";
import { ServiceDetailDialog } from "@/sections/promotion/components/service-detail-dialog";
import { PromotionProvider } from "@/sections/promotion/context/promotion-context";

export interface PromotionLandingSectionProps {
  readonly initialCatalog?: CatalogSnapshotDTO;
}

export function PromotionLandingSection({ initialCatalog }: PromotionLandingSectionProps) {
  return (
    <PromotionProvider initialCatalog={initialCatalog}>
      <Box className="flex min-h-screen flex-col bg-background">
        <PromotionNavbar />
        <Box as="main" className="flex-1">
          <HeroAksaventraSection />
          <ProductOverviewSection />
          <SchoolServicesSection />
          <PricingComparisonSection />
        </Box>
        <PromotionFooter />
        <ServiceDetailDialog />
        <SchoolInquiryModal />
      </Box>
    </PromotionProvider>
  );
}

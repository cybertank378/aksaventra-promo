"use client";

import type * as React from "react";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import type { CatalogSnapshotDTO } from "@/modules/catalog/domain/catalog-snapshot";
import { PromotionFooter } from "@/sections/promotion/components/promotion-footer";
import { PromotionNavbar } from "@/sections/promotion/components/promotion-navbar";
import { SchoolInquiryModal } from "@/sections/promotion/components/school-inquiry-modal";
import { ServiceDetailDialog } from "@/sections/promotion/components/service-detail-dialog";
import { PromotionProvider } from "@/sections/promotion/context/promotion-context";

export interface PromotionShellProps {
  readonly initialCatalog?: CatalogSnapshotDTO;
  readonly children: React.ReactNode;
}

export function PromotionShell({ initialCatalog, children }: PromotionShellProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    if (typeof window !== "undefined" && window.scrollX !== 0) {
      window.scrollTo({ left: 0, top: window.scrollY, behavior: "instant" });
    }
  }, []);

  return (
    <PromotionProvider initialCatalog={initialCatalog}>
      <Box
        data-testid="promotion-landing"
        data-hydrated={isHydrated ? "true" : "false"}
        className="flex min-h-screen w-full flex-col overflow-x-clip bg-background text-foreground"
      >
        <PromotionNavbar />
        <Box as="main" className="min-w-0 w-full flex-1 overflow-x-clip">
          {children}
        </Box>
        <PromotionFooter />
        <ServiceDetailDialog />
        <SchoolInquiryModal />
      </Box>
    </PromotionProvider>
  );
}

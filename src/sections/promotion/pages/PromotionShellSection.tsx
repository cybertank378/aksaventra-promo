"use client";

import type * as React from "react";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import type { CatalogSnapshotDTO } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import { PromotionDetailCard } from "@/sections/promotion/molecules/PromotionDetailCard";
import {
  PromotionFooter,
  PromotionNavbar,
} from "@/sections/promotion/molecules/PromotionNavigationChrome";
import {
  PromotionProvider,
  usePromotionContext,
} from "@/sections/promotion/pages/PromotionContext";

interface PromotionShellFrameProps {
  readonly children: React.ReactNode;
}

function PromotionShellFrame({ children }: PromotionShellFrameProps) {
  const { getSiteContent, selectedServiceDetail, openConsultation, closeServiceDetail } =
    usePromotionContext();

  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    if (typeof window !== "undefined" && window.scrollX !== 0) {
      window.scrollTo({ left: 0, top: window.scrollY, behavior: "instant" });
    }
  }, []);

  return (
    <Box
      data-testid="promotion-landing"
      data-hydrated={isHydrated ? "true" : "false"}
      className="flex min-h-screen w-full flex-col overflow-x-clip bg-background text-foreground"
    >
      <PromotionNavbar
        brandBlock={getSiteContent("site-footer")}
        heroBlock={getSiteContent("home-hero")}
        onOpenInquiry={(topic) => openConsultation(topic)}
      />
      <Box as="main" className="min-w-0 w-full flex-1 overflow-x-clip">
        {children}
      </Box>
      <PromotionFooter footer={getSiteContent("site-footer")} />
      <PromotionDetailCard
        service={selectedServiceDetail}
        onClose={closeServiceDetail}
        onInquire={(topic) =>
          openConsultation(topic, {
            requestType: "PARTNERSHIP",
            planOrService: selectedServiceDetail?.name,
          })
        }
      />
    </Box>
  );
}

export interface PromotionShellSectionProps {
  readonly initialCatalog?: CatalogSnapshotDTO;
  readonly children: React.ReactNode;
}

export function PromotionShellSection({ initialCatalog, children }: PromotionShellSectionProps) {
  return (
    <PromotionProvider initialCatalog={initialCatalog}>
      <PromotionShellFrame>{children}</PromotionShellFrame>
    </PromotionProvider>
  );
}

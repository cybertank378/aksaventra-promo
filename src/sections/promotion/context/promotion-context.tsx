"use client";

import * as React from "react";
import type { CatalogSnapshotDTO } from "@/modules/catalog/domain/catalog-snapshot";
import type { SchoolService } from "@/modules/catalog/domain/school-service";
import {
  type UsePromotionCatalogResult,
  usePromotionCatalog,
} from "@/sections/promotion/hooks/use-promotion-catalog";

export interface PromotionContextValue extends UsePromotionCatalogResult {
  readonly isInquiryModalOpen: boolean;
  readonly inquiryTopic: string;
  readonly selectedServiceDetail: SchoolService | null;
  readonly openInquiryModal: (topic?: string) => void;
  readonly closeInquiryModal: () => void;
  readonly openServiceDetail: (service: SchoolService) => void;
  readonly closeServiceDetail: () => void;
}

const PromotionContext = React.createContext<PromotionContextValue | null>(null);

export interface PromotionProviderProps {
  readonly initialCatalog?: CatalogSnapshotDTO;
  readonly children: React.ReactNode;
}

export function PromotionProvider({ initialCatalog, children }: PromotionProviderProps) {
  const catalogState = usePromotionCatalog(initialCatalog);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = React.useState(false);
  const [inquiryTopic, setInquiryTopic] = React.useState("Konsultasi Ekosistem Aksaventra Sekolah");
  const [selectedServiceDetail, setSelectedServiceDetail] = React.useState<SchoolService | null>(
    null,
  );

  const openInquiryModal = React.useCallback((topic?: string) => {
    setSelectedServiceDetail(null);
    setInquiryTopic(topic?.trim() || "Konsultasi Ekosistem Aksaventra Sekolah");
    setIsInquiryModalOpen(true);
  }, []);

  const closeInquiryModal = React.useCallback(() => {
    setIsInquiryModalOpen(false);
  }, []);

  const openServiceDetail = React.useCallback((service: SchoolService) => {
    setSelectedServiceDetail(service);
  }, []);

  const closeServiceDetail = React.useCallback(() => {
    setSelectedServiceDetail(null);
  }, []);

  const contextValue = React.useMemo<PromotionContextValue>(
    () => ({
      ...catalogState,
      isInquiryModalOpen,
      inquiryTopic,
      selectedServiceDetail,
      openInquiryModal,
      closeInquiryModal,
      openServiceDetail,
      closeServiceDetail,
    }),
    [
      catalogState,
      closeInquiryModal,
      closeServiceDetail,
      inquiryTopic,
      isInquiryModalOpen,
      openInquiryModal,
      openServiceDetail,
      selectedServiceDetail,
    ],
  );

  return <PromotionContext.Provider value={contextValue}>{children}</PromotionContext.Provider>;
}

export function usePromotionContext(): PromotionContextValue {
  const context = React.useContext(PromotionContext);
  if (!context) {
    throw new Error("usePromotionContext must be used inside <PromotionProvider>.");
  }
  return context;
}

"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { getErrorMessage } from "@/core/utils/errorUtils";
import type { CatalogSnapshotDTO } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import type {
  CatalogSnapshot,
  SchoolService,
  SiteContentBlock,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import { fromCatalogSnapshotDTO } from "@/modules/catalog/domain/mappers/CatalogMapper";
import type { SiteContentBlockId } from "@/modules/catalog/domain/value-objects/CatalogCode";
import { useCatalogApi } from "@/modules/catalog/presentation/hooks/useCatalogApi";
import type { SubmitInquiryReceipt } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { InquiryRequestType } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import type { SubmitSchoolInquiryInput } from "@/modules/inquiry/infrastructure/validators/inquiry.validator";
import { useInquiryApi } from "@/modules/inquiry/presentation/hooks/useInquiryApi";
import type {
  ServiceCategoryFilter,
  ServiceSortOrder,
} from "@/sections/promotion/atoms/PromotionDetailField";

export interface OpenConsultationOptions {
  readonly requestType?: InquiryRequestType;
  readonly planOrService?: string;
}

export interface PromotionContextValue {
  readonly catalog: CatalogSnapshot | null;
  readonly getSiteContent: (id: SiteContentBlockId) => SiteContentBlock | undefined;
  readonly filteredServices: readonly SchoolService[];
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly selectedCategory: ServiceCategoryFilter;
  readonly searchQuery: string;
  readonly sortOrder: ServiceSortOrder;
  readonly setSelectedCategory: (category: ServiceCategoryFilter) => void;
  readonly setSearchQuery: (query: string) => void;
  readonly setSortOrder: (order: ServiceSortOrder) => void;
  readonly resetFilters: () => void;
  readonly reloadCatalog: () => Promise<void>;
  readonly submitInquiry: (input: SubmitSchoolInquiryInput) => Promise<SubmitInquiryReceipt>;
  readonly selectedServiceDetail: SchoolService | null;
  readonly openConsultation: (topic?: string, options?: OpenConsultationOptions) => void;
  readonly openServiceDetail: (service: SchoolService) => void;
  readonly closeServiceDetail: () => void;
}

const PromotionContext = React.createContext<PromotionContextValue | null>(null);

export interface PromotionProviderProps {
  readonly initialCatalog?: CatalogSnapshotDTO;
  readonly children: React.ReactNode;
}

export function PromotionProvider({ initialCatalog, children }: PromotionProviderProps) {
  const router = useRouter();
  const catalogApi = useCatalogApi();
  const inquiryApi = useInquiryApi();

  const [catalog, setCatalog] = React.useState<CatalogSnapshot | null>(() =>
    initialCatalog ? fromCatalogSnapshotDTO(initialCatalog) : null,
  );
  const [isLoading, setIsLoading] = React.useState<boolean>(!initialCatalog);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = React.useState<ServiceCategoryFilter>("ALL");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [sortOrder, setSortOrder] = React.useState<ServiceSortOrder>("default");

  const [selectedServiceDetail, setSelectedServiceDetail] = React.useState<SchoolService | null>(
    null,
  );

  const reloadCatalog = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const nextCatalog = await catalogApi.fetchPublicCatalog();
      setCatalog(nextCatalog);
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, "Gagal memuat katalog publik Aksaventra. Silakan coba lagi."),
      );
    } finally {
      setIsLoading(false);
    }
  }, [catalogApi]);

  React.useEffect(() => {
    if (initialCatalog) {
      setCatalog(fromCatalogSnapshotDTO(initialCatalog));
      setIsLoading(false);
    } else {
      void reloadCatalog();
    }
  }, [initialCatalog, reloadCatalog]);

  const siteContentMap = React.useMemo(() => {
    const map = new Map<SiteContentBlockId, SiteContentBlock>();
    for (const block of catalog?.siteContents ?? []) {
      map.set(block.id, block);
    }
    return map;
  }, [catalog]);

  const getSiteContent = React.useCallback(
    (id: SiteContentBlockId) => siteContentMap.get(id),
    [siteContentMap],
  );

  const filteredServices = React.useMemo(() => {
    if (!catalog) {
      return [];
    }

    const normalizedSearch = searchQuery.trim().toLowerCase();
    const matched = catalog.services.filter((service) => {
      if (selectedCategory !== "ALL" && service.category !== selectedCategory) {
        return false;
      }
      if (normalizedSearch.length > 0) {
        const haystack =
          `${service.name} ${service.shortDescription} ${service.estimatedDuration}`.toLowerCase();
        return haystack.includes(normalizedSearch);
      }
      return true;
    });

    if (sortOrder === "price-asc") {
      return [...matched].sort((a, b) => a.price.amount - b.price.amount);
    }
    if (sortOrder === "price-desc") {
      return [...matched].sort((a, b) => b.price.amount - a.price.amount);
    }
    return matched;
  }, [catalog, searchQuery, selectedCategory, sortOrder]);

  const resetFilters = React.useCallback(() => {
    setSelectedCategory("ALL");
    setSearchQuery("");
    setSortOrder("default");
  }, []);

  const submitInquiry = React.useCallback(
    (input: SubmitSchoolInquiryInput) => inquiryApi.submitInquiry(input),
    [inquiryApi],
  );

  const openConsultation = React.useCallback(
    (topic?: string, options?: OpenConsultationOptions) => {
      setSelectedServiceDetail(null);
      const params = new URLSearchParams();
      if (topic?.trim()) {
        params.set("topik", topic.trim());
      }
      if (options?.requestType) {
        params.set("jenis", options.requestType);
      }
      if (options?.planOrService?.trim()) {
        params.set("paket", options.planOrService.trim());
      }
      const query = params.toString();
      router.push(query.length > 0 ? `/konsultasi?${query}` : "/konsultasi");
    },
    [router],
  );

  const openServiceDetail = React.useCallback((service: SchoolService) => {
    setSelectedServiceDetail(service);
  }, []);

  const closeServiceDetail = React.useCallback(() => {
    setSelectedServiceDetail(null);
  }, []);

  const contextValue = React.useMemo<PromotionContextValue>(
    () => ({
      catalog,
      getSiteContent,
      filteredServices,
      isLoading,
      errorMessage,
      selectedCategory,
      searchQuery,
      sortOrder,
      setSelectedCategory,
      setSearchQuery,
      setSortOrder,
      resetFilters,
      reloadCatalog,
      submitInquiry,
      selectedServiceDetail,
      openConsultation,
      openServiceDetail,
      closeServiceDetail,
    }),
    [
      catalog,
      closeServiceDetail,
      errorMessage,
      filteredServices,
      getSiteContent,
      isLoading,
      openConsultation,
      openServiceDetail,
      reloadCatalog,
      resetFilters,
      searchQuery,
      selectedCategory,
      selectedServiceDetail,
      sortOrder,
      submitInquiry,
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

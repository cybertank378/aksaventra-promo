"use client";

import * as React from "react";
import { getErrorMessage } from "@/core/utils/errorUtils";
import {
  type CatalogSnapshot,
  type CatalogSnapshotDTO,
  fromCatalogSnapshotDTO,
} from "@/modules/catalog/domain/catalog-snapshot";
import type { SchoolService, SchoolServiceCategory } from "@/modules/catalog/domain/school-service";
import type { SiteContentBlock, SiteContentBlockId } from "@/modules/catalog/domain/site-content";
import { HttpCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/http-catalog-adapter";
import type { SubmitSchoolInquiryInput } from "@/modules/inquiry/application/schemas/inquiry-input-schema";
import {
  HttpInquiryAdapter,
  type SubmitInquiryReceipt,
} from "@/modules/inquiry/infrastructure/adapters/http-inquiry-adapter";

export type ServiceCategoryFilter = "ALL" | SchoolServiceCategory;
export type ServiceSortOrder = "default" | "price-asc" | "price-desc";

export interface UsePromotionCatalogResult {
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
}

export function usePromotionCatalog(
  initialCatalogDTO?: CatalogSnapshotDTO,
): UsePromotionCatalogResult {
  const catalogAdapter = React.useMemo(() => new HttpCatalogAdapter(), []);
  const inquiryAdapter = React.useMemo(() => new HttpInquiryAdapter(), []);

  const [catalog, setCatalog] = React.useState<CatalogSnapshot | null>(() =>
    initialCatalogDTO ? fromCatalogSnapshotDTO(initialCatalogDTO) : null,
  );
  const [isLoading, setIsLoading] = React.useState<boolean>(!initialCatalogDTO);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = React.useState<ServiceCategoryFilter>("ALL");
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [sortOrder, setSortOrder] = React.useState<ServiceSortOrder>("default");

  const reloadCatalog = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const nextCatalog = await catalogAdapter.fetchPublicCatalog();
      setCatalog(nextCatalog);
    } catch (error) {
      setErrorMessage(
        getErrorMessage(error, "Gagal memuat katalog publik Aksaventra. Silakan coba lagi."),
      );
    } finally {
      setIsLoading(false);
    }
  }, [catalogAdapter]);

  React.useEffect(() => {
    if (initialCatalogDTO) {
      setCatalog(fromCatalogSnapshotDTO(initialCatalogDTO));
      setIsLoading(false);
    } else {
      void reloadCatalog();
    }
  }, [initialCatalogDTO, reloadCatalog]);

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
    (input: SubmitSchoolInquiryInput) => inquiryAdapter.submitInquiry(input),
    [inquiryAdapter],
  );

  return {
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
  };
}

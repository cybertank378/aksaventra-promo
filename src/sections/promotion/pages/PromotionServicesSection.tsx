"use client";

import { PromotionServicesView } from "@/sections/promotion/organisms/PromotionServicesView";
import { usePromotionContext } from "@/sections/promotion/pages/PromotionContext";

export function PromotionServicesSection() {
  const {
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
    openServiceDetail,
    openConsultation,
  } = usePromotionContext();

  return (
    <PromotionServicesView
      allServices={catalog?.services ?? []}
      filteredServices={filteredServices}
      pageContent={getSiteContent("page-layanan")}
      isLoading={isLoading}
      errorMessage={errorMessage}
      selectedCategory={selectedCategory}
      searchQuery={searchQuery}
      sortOrder={sortOrder}
      onSelectCategory={setSelectedCategory}
      onSearchChange={setSearchQuery}
      onSortChange={setSortOrder}
      onResetFilters={resetFilters}
      onReloadCatalog={reloadCatalog}
      onOpenServiceDetail={openServiceDetail}
      onOpenInquiry={(topic) => openConsultation(topic, { requestType: "PARTNERSHIP" })}
    />
  );
}

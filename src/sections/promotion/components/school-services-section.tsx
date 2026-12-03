"use client";

import { Clock, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Select, SelectOption } from "@/components/ui/select";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import {
  SCHOOL_SERVICE_CATEGORIES,
  SCHOOL_SERVICE_CATEGORY_LABELS,
} from "@/modules/catalog/domain/school-service";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";
import type {
  ServiceCategoryFilter,
  ServiceSortOrder,
} from "@/sections/promotion/hooks/use-promotion-catalog";

export function SchoolServicesSection() {
  const {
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
    openInquiryModal,
  } = usePromotionContext();

  const pageContent = getSiteContent("page-layanan");

  const categoryOptions: readonly { value: ServiceCategoryFilter; label: string }[] = [
    { value: "ALL", label: "Semua Layanan" },
    ...SCHOOL_SERVICE_CATEGORIES.map((category) => ({
      value: category,
      label: SCHOOL_SERVICE_CATEGORY_LABELS[category],
    })),
  ];

  return (
    <Box
      as="section"
      id="jasa"
      data-testid="school-services-section"
      className="border-b border-border bg-background py-16 sm:py-20 lg:py-24"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="xs" className="max-w-3xl">
            {pageContent?.badge ? (
              <Typography variant="caption" tone="primary" className="font-semibold">
                {pageContent.badge}
              </Typography>
            ) : null}
            <Typography variant="h1" className="tracking-tight text-foreground">
              {pageContent?.heading ?? ""}
            </Typography>
            {pageContent?.bodyRichText ? (
              <RichTextContent content={pageContent.bodyRichText} />
            ) : null}
          </Flex>

          <Flex direction="col" gap="md">
            <Box className="w-full rounded-xl bg-muted p-1 sm:w-fit">
              <Flex
                align="center"
                gap="xs"
                wrap="wrap"
                role="group"
                aria-label="Filter kategori jasa"
              >
                {categoryOptions.map((option) => {
                  const isActive = selectedCategory === option.value;
                  return (
                    <Button
                      key={option.value}
                      size="sm"
                      variant="ghost"
                      aria-pressed={isActive}
                      data-testid={`category-filter-${option.value}`}
                      className={
                        isActive
                          ? "rounded-lg bg-card text-foreground shadow-xs hover:bg-card"
                          : "rounded-lg bg-transparent text-muted-foreground hover:bg-background/60 hover:text-foreground"
                      }
                      onClick={() => setSelectedCategory(option.value)}
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </Flex>
            </Box>

            <Grid cols={2} gap="sm">
              <Box className="relative">
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Cari layanan (misal: Server, HOTS/AKM, Workshop)..."
                  aria-label="Cari layanan sekolah"
                  data-testid="service-search-input"
                />
              </Box>

              <Flex align="center" gap="sm">
                <SlidersHorizontal
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <Select
                  aria-label="Urutkan layanan"
                  data-testid="service-sort-select"
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value as ServiceSortOrder)}
                >
                  <SelectOption value="default">Urutan Rekomendasi</SelectOption>
                  <SelectOption value="price-asc">Estimasi Biaya: Terendah</SelectOption>
                  <SelectOption value="price-desc">Estimasi Biaya: Tertinggi</SelectOption>
                </Select>
              </Flex>
            </Grid>
          </Flex>

          {errorMessage ? (
            <Alert variant="destructive">
              <AlertTitle>Gagal Memuat Katalog Jasa</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
              <Box className="pt-3">
                <Button size="sm" variant="outline" onClick={() => void reloadCatalog()}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Muat Ulang
                </Button>
              </Box>
            </Alert>
          ) : isLoading ? (
            <Grid cols={2} gap="md">
              <CardSkeleton className="min-h-64" />
              <CardSkeleton className="min-h-64" />
              <CardSkeleton className="min-h-64" />
              <CardSkeleton className="min-h-64" />
            </Grid>
          ) : filteredServices.length === 0 ? (
            <Card className="rounded-2xl border-border bg-surface-secondary p-8 shadow-none">
              <Flex direction="col" align="center" gap="sm" className="text-center">
                <Search className="size-8 text-muted-foreground" aria-hidden="true" />
                <Typography variant="h4" className="text-foreground">
                  Layanan Tidak Ditemukan
                </Typography>
                <Typography variant="muted" className="max-w-md text-muted-foreground">
                  Tidak ada jasa sekolah yang cocok dengan filter atau kata kunci pencarian saat
                  ini.
                </Typography>
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Reset Filter
                </Button>
              </Flex>
            </Card>
          ) : (
            <Grid cols={2} gap="md">
              {filteredServices.map((service) => (
                <Card
                  key={service.id}
                  data-testid="service-card"
                  className="flex h-full flex-col justify-between rounded-2xl border-border bg-card shadow-none transition-all duration-150 hover:border-primary/50 hover:shadow-sm"
                >
                  <CardHeader className="p-6 pb-4 sm:p-7 sm:pb-4">
                    <Flex align="center" justify="between" gap="sm" wrap="wrap">
                      <Badge variant="secondary">
                        {SCHOOL_SERVICE_CATEGORY_LABELS[service.category]}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="bg-surface-secondary font-medium text-muted-foreground"
                      >
                        <Clock className="size-3.5" aria-hidden="true" />
                        {service.estimatedDuration}
                      </Badge>
                    </Flex>
                    <CardTitle className="pt-3 text-lg tracking-tight text-foreground">
                      {service.name}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex-1 px-6 pb-6 pt-0 sm:px-7">
                    <RichTextContent content={service.shortDescription} />
                  </CardContent>

                  <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-5 sm:px-7">
                    <Flex direction="col">
                      <Typography as="span" variant="caption" className="text-muted-foreground">
                        Estimasi Investasi
                      </Typography>
                      <Typography as="span" variant="h4" className="tracking-tight text-foreground">
                        {service.price.format()}
                      </Typography>
                    </Flex>

                    <Flex align="center" gap="xs">
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`service-detail-btn-${service.id}`}
                        onClick={() => openServiceDetail(service)}
                      >
                        Detail
                      </Button>
                      <Button
                        size="sm"
                        data-testid={`service-inquire-btn-${service.id}`}
                        onClick={() => openInquiryModal(`Permintaan Jasa: ${service.name}`)}
                      >
                        Ajukan Jasa
                      </Button>
                    </Flex>
                  </CardFooter>
                </Card>
              ))}
            </Grid>
          )}
        </Flex>
      </Container>
    </Box>
  );
}

"use client";

import { Clock, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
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
      className="bg-background py-16 sm:py-20"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="xs" className="max-w-2xl">
            <Badge variant="secondary" className="w-fit">
              Layanan Implementasi Sekolah
            </Badge>
            <Typography variant="h2">Katalog Jasa &amp; Pendampingan IT Sekolah</Typography>
            <Typography variant="muted">
              Didampingi langsung oleh engineer pendidikan berpengalaman — mulai dari instalasi
              server ujian lokal/cloud, konversi soal HOTS/AKM, hingga pelatihan operator sekolah.
            </Typography>
          </Flex>

          <Card className="p-4 sm:p-5">
            <Flex direction="col" gap="md">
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
                      variant={isActive ? "default" : "outline"}
                      aria-pressed={isActive}
                      data-testid={`category-filter-${option.value}`}
                      onClick={() => setSelectedCategory(option.value)}
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </Flex>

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
          </Card>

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
              <CardSkeleton className="min-h-60" />
              <CardSkeleton className="min-h-60" />
              <CardSkeleton className="min-h-60" />
              <CardSkeleton className="min-h-60" />
            </Grid>
          ) : filteredServices.length === 0 ? (
            <Card className="p-8">
              <Flex direction="col" align="center" gap="sm" className="text-center">
                <Search className="size-8 text-muted-foreground" aria-hidden="true" />
                <Typography variant="h4">Layanan Tidak Ditemukan</Typography>
                <Typography variant="muted" className="max-w-md">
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
                  className="flex h-full flex-col justify-between hover:border-indigo-300"
                >
                  <CardHeader>
                    <Flex align="center" justify="between" gap="sm" wrap="wrap">
                      <Badge variant="secondary">
                        {SCHOOL_SERVICE_CATEGORY_LABELS[service.category]}
                      </Badge>
                      <Flex align="center" gap="xs" className="text-muted-foreground">
                        <Clock className="size-3.5" aria-hidden="true" />
                        <Typography as="span" variant="caption">
                          {service.estimatedDuration}
                        </Typography>
                      </Flex>
                    </Flex>
                    <CardTitle className="pt-2">{service.name}</CardTitle>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <CardDescription>{service.shortDescription}</CardDescription>
                  </CardContent>

                  <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                    <Flex direction="col">
                      <Typography as="span" variant="caption">
                        Estimasi Investasi
                      </Typography>
                      <Typography as="span" variant="h4" tone="primary">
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

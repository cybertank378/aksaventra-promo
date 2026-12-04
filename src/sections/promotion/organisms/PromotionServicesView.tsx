"use client";

import {
  ArrowRight,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Layers,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppImage } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { AppLink } from "@/components/ui/link";
import { Reveal } from "@/components/ui/reveal";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Select, SelectOption } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import type {
  SchoolService,
  SiteContentBlock,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import {
  SCHOOL_SERVICE_CATEGORIES,
  SCHOOL_SERVICE_CATEGORY_LABELS,
} from "@/modules/catalog/domain/value-objects/CatalogCode";
import {
  parseHighlightPairs,
  SERVICE_CATEGORY_VISUALS,
  type ServiceCategoryFilter,
  type ServiceSortOrder,
} from "@/sections/promotion/atoms/PromotionDetailField";
import {
  PromotionHeroCard,
  PromotionMetricTile,
} from "@/sections/promotion/atoms/PromotionHeroCard";

const WORKFLOW_ICONS = [ClipboardCheck, Server, GraduationCap, ShieldCheck] as const;

export interface PromotionServicesViewProps {
  readonly allServices: readonly SchoolService[];
  readonly filteredServices: readonly SchoolService[];
  readonly pageContent: SiteContentBlock | undefined;
  readonly isLoading: boolean;
  readonly errorMessage: string | null;
  readonly selectedCategory: ServiceCategoryFilter;
  readonly searchQuery: string;
  readonly sortOrder: ServiceSortOrder;
  readonly onSelectCategory: (category: ServiceCategoryFilter) => void;
  readonly onSearchChange: (query: string) => void;
  readonly onSortChange: (order: ServiceSortOrder) => void;
  readonly onResetFilters: () => void;
  readonly onReloadCatalog: () => Promise<void>;
  readonly onOpenServiceDetail: (service: SchoolService) => void;
  readonly onOpenInquiry: (topic?: string) => void;
}

export function PromotionServicesView({
  allServices,
  filteredServices,
  pageContent,
  isLoading,
  errorMessage,
  selectedCategory,
  searchQuery,
  sortOrder,
  onSelectCategory,
  onSearchChange,
  onSortChange,
  onResetFilters,
  onReloadCatalog,
  onOpenServiceDetail,
  onOpenInquiry,
}: PromotionServicesViewProps) {
  const parsedHighlights = parseHighlightPairs(pageContent?.highlights ?? []);
  const workflowSteps = parsedHighlights.slice(0, 4);
  const customBanner = parsedHighlights[4];

  const categoryCounts = new Map<ServiceCategoryFilter, number>();
  categoryCounts.set("ALL", allServices.length);
  for (const category of SCHOOL_SERVICE_CATEGORIES) {
    categoryCounts.set(
      category,
      allServices.filter((service) => service.category === category).length,
    );
  }

  const lowestService = allServices.reduce<SchoolService | null>((lowest, current) => {
    if (!lowest || current.price.amount < lowest.price.amount) {
      return current;
    }
    return lowest;
  }, null);

  const activeCategoryCount = SCHOOL_SERVICE_CATEGORIES.filter(
    (category) => (categoryCounts.get(category) ?? 0) > 0,
  ).length;

  const hasActiveFilter =
    selectedCategory !== "ALL" || searchQuery.trim().length > 0 || sortOrder !== "default";

  const categoryOptions: readonly {
    readonly value: ServiceCategoryFilter;
    readonly label: string;
    readonly count: number;
  }[] = [
    { value: "ALL", label: "Semua Layanan", count: categoryCounts.get("ALL") ?? 0 },
    ...SCHOOL_SERVICE_CATEGORIES.map((category) => ({
      value: category,
      label: SCHOOL_SERVICE_CATEGORY_LABELS[category],
      count: categoryCounts.get(category) ?? 0,
    })),
  ];

  return (
    <Box as="section" id="jasa" data-testid="school-services-section" className="bg-background">
      <Box className="border-b border-border bg-background py-12 sm:py-16 lg:py-20">
        <Container size="xl">
          <Grid className="grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-7">
              <Flex direction="col" gap="lg">
                <Flex direction="col" gap="xs">
                  {pageContent?.badge ? (
                    <Typography variant="caption" tone="primary" className="font-semibold">
                      {pageContent.badge}
                    </Typography>
                  ) : null}
                  <Typography variant="h1" className="max-w-2xl tracking-tight text-foreground">
                    {pageContent?.heading ?? ""}
                  </Typography>
                  {pageContent?.bodyRichText ? (
                    <Box className="max-w-2xl pt-1">
                      <RichTextContent
                        content={pageContent.bodyRichText}
                        className="text-base leading-relaxed text-muted-foreground sm:text-lg"
                      />
                    </Box>
                  ) : null}
                </Flex>

                {allServices.length > 0 ? (
                  <Grid className="grid-cols-1 gap-3 sm:grid-cols-3">
                    <PromotionMetricTile
                      label="Katalog Tersedia"
                      value={`${allServices.length} Layanan Aktif`}
                    />
                    <PromotionMetricTile
                      label="Bidang Pendampingan"
                      value={`${activeCategoryCount} Kategori Teknis`}
                    />
                    {lowestService ? (
                      <PromotionMetricTile
                        label="Estimasi Mulai Dari"
                        value={lowestService.price.format()}
                        tone="primary"
                      />
                    ) : null}
                  </Grid>
                ) : null}

                <Flex align="center" gap="sm" wrap="wrap">
                  <Button
                    size="lg"
                    data-testid="services-hero-consult-cta"
                    onClick={() => onOpenInquiry("Konsultasi Layanan Implementasi IT Sekolah")}
                  >
                    {pageContent?.primaryCtaLabel || "Konsultasi Kebutuhan Sekolah"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <AppLink
                      href="/harga"
                      className="text-foreground no-underline hover:text-foreground"
                    >
                      {pageContent?.secondaryCtaLabel || "Bandingkan Paket Tahunan"}
                    </AppLink>
                  </Button>
                </Flex>
              </Flex>
            </Reveal>

            <Reveal delayMs={150} className="lg:col-span-5">
              <PromotionHeroCard
                imageSrc="/images/feature-lms-services.jpg"
                imageAlt="Ilustrasi layanan implementasi server, migrasi bank soal, dan pelatihan operator sekolah Aksaventra"
                footerLabel="Dikerjakan Engineer Pendidikan"
                footerBadge="Remote & On-Site"
              />
            </Reveal>
          </Grid>
        </Container>
      </Box>

      {workflowSteps.length > 0 ? (
        <Box
          data-testid="services-workflow-strip"
          className="border-b border-border bg-surface-secondary py-12 sm:py-16"
        >
          <Container size="xl">
            <Flex direction="col" gap="lg">
              <Flex direction="responsive" align="end" justify="between" gap="sm">
                <Flex direction="col" gap="xs">
                  <Typography variant="caption" tone="primary" className="font-semibold">
                    Alur Implementasi Lapangan
                  </Typography>
                  <Typography variant="h2" className="tracking-tight text-foreground">
                    Tahapan Pendampingan Hingga Hari-H Ujian
                  </Typography>
                </Flex>
                <Typography variant="caption" className="text-muted-foreground">
                  Setiap tahapan terdokumentasi jelas agar tim operator sekolah siap mandiri
                </Typography>
              </Flex>

              <Grid cols={4} gap="md">
                {workflowSteps.map((step, index) => {
                  const StepIcon = WORKFLOW_ICONS[index] ?? Layers;
                  const delay = index === 0 ? 0 : index === 1 ? 75 : index === 2 ? 150 : 225;
                  return (
                    <Reveal key={step.title} delayMs={delay}>
                      <Card className="flex h-full flex-col justify-between rounded-2xl border-border bg-card p-5 shadow-none transition-colors hover:border-primary/40">
                        <Flex direction="col" gap="sm">
                          <Flex align="center" justify="between" gap="sm">
                            <Flex
                              align="center"
                              justify="center"
                              className="size-10 rounded-xl bg-secondary text-primary-text"
                            >
                              <StepIcon className="size-5" aria-hidden="true" />
                            </Flex>
                            <Typography
                              variant="caption"
                              className="font-mono font-semibold text-muted-foreground"
                            >
                              Tahap 0{index + 1}
                            </Typography>
                          </Flex>
                          <Typography
                            variant="h4"
                            className="pt-1 text-base tracking-tight text-foreground"
                          >
                            {step.title.replace(/^0?\d+\s+/, "")}
                          </Typography>
                          {step.description ? (
                            <Typography variant="caption" className="leading-relaxed">
                              {step.description}
                            </Typography>
                          ) : null}
                        </Flex>
                      </Card>
                    </Reveal>
                  );
                })}
              </Grid>
            </Flex>
          </Container>
        </Box>
      ) : null}

      <Box className="border-b border-border bg-background py-14 sm:py-20">
        <Container size="xl">
          <Flex direction="col" gap="xl">
            <Card className="rounded-2xl border-border bg-surface-secondary/70 p-4 shadow-none sm:p-5">
              <Flex direction="col" gap="md">
                <Flex direction="responsive" align="center" justify="between" gap="sm">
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
                            onClick={() => onSelectCategory(option.value)}
                          >
                            {option.label}
                            <Typography
                              as="span"
                              variant="caption"
                              className="ml-1 tabular-nums text-muted-foreground"
                            >
                              ({option.count})
                            </Typography>
                          </Button>
                        );
                      })}
                    </Flex>
                  </Box>

                  {hasActiveFilter ? (
                    <Button variant="ghost" size="sm" onClick={onResetFilters}>
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      Reset Filter
                    </Button>
                  ) : null}
                </Flex>

                <Grid cols={2} gap="sm">
                  <Flex align="center" className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => onSearchChange(event.target.value)}
                      placeholder="Cari layanan (misal: Server, HOTS/AKM, Mini PC, Backup)..."
                      aria-label="Cari layanan sekolah"
                      className="pl-9"
                      data-testid="service-search-input"
                    />
                  </Flex>

                  <Flex align="center" gap="sm">
                    <SlidersHorizontal
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Select
                      aria-label="Urutkan layanan"
                      data-testid="service-sort-select"
                      value={sortOrder}
                      onChange={(event) => onSortChange(event.target.value as ServiceSortOrder)}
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
                  <Button size="sm" variant="outline" onClick={() => void onReloadCatalog()}>
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Muat Ulang
                  </Button>
                </Box>
              </Alert>
            ) : isLoading ? (
              <Grid cols={2} gap="lg">
                <CardSkeleton className="min-h-96" />
                <CardSkeleton className="min-h-96" />
                <CardSkeleton className="min-h-96" />
                <CardSkeleton className="min-h-96" />
              </Grid>
            ) : filteredServices.length === 0 ? (
              <Card className="rounded-2xl border-border bg-surface-secondary p-10 shadow-none">
                <Flex direction="col" align="center" gap="sm" className="text-center">
                  <Search className="size-8 text-muted-foreground" aria-hidden="true" />
                  <Typography variant="h4" className="text-foreground">
                    Layanan Tidak Ditemukan
                  </Typography>
                  <Typography variant="muted" className="max-w-md text-muted-foreground">
                    Tidak ada jasa sekolah yang cocok dengan kategori atau kata kunci pencarian saat
                    ini. Coba reset filter atau hubungi tim kami untuk kebutuhan khusus.
                  </Typography>
                  <Flex align="center" gap="sm" wrap="wrap" className="pt-2">
                    <Button variant="outline" size="sm" onClick={onResetFilters}>
                      <RotateCcw className="size-4" aria-hidden="true" />
                      Reset Filter
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onOpenInquiry("Permintaan Layanan Khusus Sekolah")}
                    >
                      Konsultasi Kebutuhan Khusus
                    </Button>
                  </Flex>
                </Flex>
              </Card>
            ) : (
              <Grid cols={2} gap="lg">
                {filteredServices.map((service, index) => {
                  const visual = SERVICE_CATEGORY_VISUALS[service.category];
                  const CategoryIcon = visual.icon;
                  const delay = index % 2 === 0 ? 0 : 75;

                  return (
                    <Reveal key={service.id} delayMs={delay}>
                      <Card
                        data-testid="service-card"
                        className="group flex h-full flex-col overflow-hidden rounded-2xl border-border bg-card shadow-none transition-all duration-200 hover:border-primary/50 hover:shadow-md"
                      >
                        <Box className="relative overflow-hidden border-b border-border bg-surface-secondary">
                          <AppImage
                            src={visual.imageSrc}
                            alt={visual.imageAlt}
                            width={1280}
                            height={720}
                            className="aspect-video w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </Box>

                        <CardHeader className="p-6 pb-3 sm:p-7 sm:pb-3">
                          <Flex align="center" justify="between" gap="sm" wrap="wrap">
                            <Flex align="center" gap="sm">
                              <Flex
                                align="center"
                                justify="center"
                                className="size-9 shrink-0 rounded-lg bg-secondary text-primary-text"
                              >
                                <CategoryIcon className="size-4" aria-hidden="true" />
                              </Flex>
                              <Badge variant="secondary">
                                {SCHOOL_SERVICE_CATEGORY_LABELS[service.category]}
                              </Badge>
                            </Flex>

                            <Flex align="center" gap="xs" wrap="wrap">
                              <Badge
                                variant="outline"
                                className="bg-surface-secondary font-medium text-muted-foreground"
                              >
                                <Clock className="size-3.5" aria-hidden="true" />
                                {service.estimatedDuration}
                              </Badge>
                            </Flex>
                          </Flex>

                          <CardTitle className="pt-3 text-xl leading-snug tracking-tight text-foreground">
                            {service.name}
                          </CardTitle>
                        </CardHeader>

                        <CardContent className="flex-1 px-6 pb-6 pt-1 sm:px-7">
                          <Separator className="mb-4" />
                          <Typography
                            variant="caption"
                            className="mb-2 block font-semibold text-foreground"
                          >
                            Ruang Lingkup &amp; Deliverable ({visual.deliveryMode})
                          </Typography>
                          <RichTextContent content={service.shortDescription} />
                        </CardContent>

                        <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-secondary/50 px-6 py-5 sm:px-7">
                          <Flex direction="col">
                            <Typography
                              as="span"
                              variant="caption"
                              className="text-muted-foreground"
                            >
                              Estimasi Investasi
                            </Typography>
                            <Typography
                              as="span"
                              variant="h3"
                              tone="primary"
                              className="tabular-nums tracking-tight"
                            >
                              {service.price.format()}
                            </Typography>
                          </Flex>

                          <Flex align="center" gap="xs">
                            <Button
                              size="sm"
                              variant="outline"
                              data-testid={`service-detail-btn-${service.id}`}
                              onClick={() => onOpenServiceDetail(service)}
                            >
                              Detail Cakupan
                            </Button>
                            <Button
                              size="sm"
                              data-testid={`service-inquire-btn-${service.id}`}
                              onClick={() => onOpenInquiry(`Permintaan Jasa: ${service.name}`)}
                            >
                              Ajukan Jasa
                            </Button>
                          </Flex>
                        </CardFooter>
                      </Card>
                    </Reveal>
                  );
                })}
              </Grid>
            )}
          </Flex>
        </Container>
      </Box>

      {customBanner ? (
        <Box className="bg-surface-secondary py-14 sm:py-16">
          <Container size="xl">
            <Reveal>
              <Card className="rounded-2xl border-border bg-card p-6 shadow-xs sm:p-10">
                <Flex direction="responsive" align="center" justify="between" gap="lg">
                  <Flex direction="col" gap="xs" className="max-w-2xl">
                    <Typography variant="h2" className="tracking-tight text-foreground">
                      {customBanner.title}
                    </Typography>
                    {customBanner.description ? (
                      <Typography variant="muted" className="text-muted-foreground">
                        {customBanner.description}
                      </Typography>
                    ) : null}
                  </Flex>

                  <Flex align="center" gap="sm" wrap="wrap" className="shrink-0">
                    <Button
                      size="lg"
                      onClick={() => onOpenInquiry("Permintaan Paket Gabungan Layanan Sekolah")}
                    >
                      {pageContent?.primaryCtaLabel || "Konsultasi Kebutuhan Sekolah"}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                    <Button variant="outline" size="lg" asChild>
                      <AppLink
                        href="/harga"
                        className="text-foreground no-underline hover:text-foreground"
                      >
                        {pageContent?.secondaryCtaLabel || "Bandingkan Paket Tahunan"}
                      </AppLink>
                    </Button>
                  </Flex>
                </Flex>
              </Card>
            </Reveal>
          </Container>
        </Box>
      ) : null}
    </Box>
  );
}

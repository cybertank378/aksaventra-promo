"use client";

import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cloud,
  FileSpreadsheet,
  HardDrive,
  Layers,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppLink } from "@/components/ui/link";
import { List, ListItem } from "@/components/ui/list";
import { Reveal } from "@/components/ui/reveal";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Separator } from "@/components/ui/separator";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import type {
  PricingPlan,
  SiteContentBlock,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import { BILLING_CYCLE_LABELS } from "@/modules/catalog/domain/value-objects/CatalogCode";
import {
  classifyPlanDeployment,
  type DeploymentFilter,
  formatIdrRounded,
} from "@/sections/promotion/atoms/PromotionDetailField";
import {
  PromotionHeroCard,
  PromotionMetricTile,
} from "@/sections/promotion/atoms/PromotionHeroCard";
import {
  type ArchitectureComparisonRow,
  PromotionTableView,
} from "@/sections/promotion/molecules/PromotionTableView";

interface ProposalCallout {
  readonly title: string;
  readonly description: string;
}

export interface PromotionPricingViewProps {
  readonly pricingPlans: readonly PricingPlan[];
  readonly pageContent: SiteContentBlock | undefined;
  readonly isLoading: boolean;
  readonly onOpenInquiry: (topic?: string) => void;
}

export function PromotionPricingView({
  pricingPlans,
  pageContent,
  isLoading,
  onOpenInquiry,
}: PromotionPricingViewProps) {
  const [deploymentFilter, setDeploymentFilter] = useState<DeploymentFilter>("ALL");

  const comparisonRows: ArchitectureComparisonRow[] = [];
  let proposalCallout: ProposalCallout | null = null;

  for (const entry of pageContent?.highlights ?? []) {
    const parts = entry.split("|").map((part) => part.trim());
    if (parts.length >= 3 && parts[0] && parts[1] && parts[2]) {
      comparisonRows.push({
        aspect: parts[0],
        cloud: parts[1],
        hybrid: parts[2],
      });
    } else if (parts.length === 2 && parts[0]) {
      proposalCallout = {
        title: parts[0],
        description: parts[1] ?? "",
      };
    }
  }

  const paidAnnualPlans = pricingPlans.filter(
    (plan) => plan.billingCycle === "TAHUNAN" && !plan.price.isFree(),
  );
  const lowestAnnualPlan = paidAnnualPlans.reduce<PricingPlan | null>((lowest, current) => {
    if (!lowest || current.price.amount < lowest.price.amount) {
      return current;
    }
    return lowest;
  }, null);

  const cloudPlansCount = pricingPlans.filter(
    (plan) => classifyPlanDeployment(plan).supportsCloud,
  ).length;
  const hybridPlansCount = pricingPlans.filter(
    (plan) => classifyPlanDeployment(plan).supportsHybrid,
  ).length;

  const filteredPlans = pricingPlans.filter((plan) => {
    const meta = classifyPlanDeployment(plan);
    if (deploymentFilter === "CLOUD") {
      return meta.supportsCloud;
    }
    if (deploymentFilter === "HYBRID") {
      return meta.supportsHybrid;
    }
    return true;
  });

  const filterTabs: readonly {
    readonly key: DeploymentFilter;
    readonly label: string;
    readonly count: number;
  }[] = [
    { key: "ALL", label: "Semua Paket", count: pricingPlans.length },
    { key: "CLOUD", label: "Cloud VPS", count: cloudPlansCount },
    { key: "HYBRID", label: "Mini PC Hybrid", count: hybridPlansCount },
  ];

  return (
    <Box as="section" id="harga" data-testid="pricing-comparison-section" className="bg-background">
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

                {pricingPlans.length > 0 ? (
                  <Grid className="grid-cols-1 gap-3 sm:grid-cols-3">
                    <PromotionMetricTile
                      label="Pilihan Skema"
                      value={`${pricingPlans.length} Paket Lisensi`}
                    />
                    {lowestAnnualPlan ? (
                      <PromotionMetricTile
                        label="Investasi Mulai Dari"
                        value={`${lowestAnnualPlan.price.format()}/thn`}
                        tone="primary"
                      />
                    ) : null}
                    {lowestAnnualPlan ? (
                      <PromotionMetricTile
                        label="Estimasi Bulanan"
                        value={`${formatIdrRounded(lowestAnnualPlan.price.amount / 12)}/bln`}
                      />
                    ) : null}
                  </Grid>
                ) : null}

                <Flex align="center" gap="sm" wrap="wrap">
                  <Button
                    size="lg"
                    data-testid="pricing-hero-proposal-cta"
                    onClick={() => onOpenInquiry("Permintaan Proposal & RAB Paket Sekolah")}
                  >
                    {pageContent?.primaryCtaLabel || "Minta Proposal & RAB Sekolah"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <AppLink
                      href="/layanan"
                      className="text-foreground no-underline hover:text-foreground"
                    >
                      {pageContent?.secondaryCtaLabel || "Lihat Jasa Pendampingan"}
                    </AppLink>
                  </Button>
                </Flex>
              </Flex>
            </Reveal>

            <Reveal delayMs={150} className="lg:col-span-5">
              <PromotionHeroCard
                imageSrc="/images/pricing-school-packages.jpg"
                imageAlt="Ilustrasi perbandingan arsitektur paket Cloud VPS terisolasi dan Mini PC Local Hybrid untuk sekolah"
                footerLabel="Cloud VPS & Mini PC Local Hybrid"
                footerBadge="Dana BOS & Komite"
              />
            </Reveal>
          </Grid>
        </Container>
      </Box>

      <Box className="border-b border-border bg-surface-secondary py-14 sm:py-20">
        <Container size="xl">
          <Flex direction="col" gap="xl">
            <Flex direction="responsive" align="center" justify="between" gap="md">
              <Flex direction="col" gap="xs">
                <Typography variant="h2" className="tracking-tight text-foreground">
                  Pilih Skema Sesuai Kondisi Jaringan Sekolah
                </Typography>
                <Typography variant="muted" className="text-muted-foreground">
                  Saring paket berdasarkan arsitektur server Cloud VPS atau Mini PC lokal
                  offline-first.
                </Typography>
              </Flex>

              <Box className="w-full rounded-xl bg-muted p-1 sm:w-fit">
                <Flex
                  align="center"
                  gap="xs"
                  wrap="wrap"
                  role="group"
                  aria-label="Filter arsitektur paket harga"
                >
                  {filterTabs.map((tab) => {
                    const isActive = deploymentFilter === tab.key;
                    return (
                      <Button
                        key={tab.key}
                        size="sm"
                        variant="ghost"
                        aria-pressed={isActive}
                        data-testid={`pricing-filter-${tab.key}`}
                        className={
                          isActive
                            ? "rounded-lg bg-card text-foreground shadow-xs hover:bg-card"
                            : "rounded-lg bg-transparent text-muted-foreground hover:bg-background/60 hover:text-foreground"
                        }
                        onClick={() => setDeploymentFilter(tab.key)}
                      >
                        {tab.label}
                        <Typography
                          as="span"
                          variant="caption"
                          className="ml-1 tabular-nums text-muted-foreground"
                        >
                          ({tab.count})
                        </Typography>
                      </Button>
                    );
                  })}
                </Flex>
              </Box>
            </Flex>

            {isLoading ? (
              <Grid cols={2} gap="lg">
                <CardSkeleton className="min-h-96" />
                <CardSkeleton className="min-h-96" />
                <CardSkeleton className="min-h-96" />
                <CardSkeleton className="min-h-96" />
              </Grid>
            ) : filteredPlans.length === 0 ? (
              <Alert variant="info">
                <AlertTitle>Paket Harga Belum Tersedia</AlertTitle>
                <AlertDescription>
                  Hubungi tim konsultan kami untuk mendapatkan penawaran lisensi khusus sekolah
                  Anda.
                </AlertDescription>
              </Alert>
            ) : (
              <Grid cols={2} gap="lg">
                {filteredPlans.map((plan, index) => {
                  const deployment = classifyPlanDeployment(plan);
                  const ModeIcon =
                    deployment.mode === "hybrid"
                      ? HardDrive
                      : deployment.mode === "flexible"
                        ? Layers
                        : Cloud;
                  const delay = index % 2 === 0 ? 0 : 75;
                  const showMonthlyEstimate =
                    plan.billingCycle === "TAHUNAN" && !plan.price.isFree();

                  return (
                    <Reveal key={plan.id} delayMs={delay}>
                      <Card
                        data-testid="pricing-card"
                        className={
                          plan.isPopular
                            ? "relative flex h-full flex-col justify-between rounded-2xl border-primary bg-card shadow-lg ring-2 ring-primary"
                            : "flex h-full flex-col justify-between rounded-2xl border-border bg-card shadow-none transition-all duration-200 hover:border-primary/40 hover:shadow-sm"
                        }
                      >
                        <CardHeader className="p-6 pb-4 sm:p-7 sm:pb-4">
                          <Flex align="center" justify="between" gap="sm" wrap="wrap">
                            <Flex align="center" gap="sm">
                              <Flex
                                align="center"
                                justify="center"
                                className="size-10 shrink-0 rounded-xl bg-secondary text-primary-text"
                              >
                                <ModeIcon className="size-5" aria-hidden="true" />
                              </Flex>
                              <Badge variant="outline">{deployment.label}</Badge>
                            </Flex>
                            {plan.isPopular ? (
                              <Badge variant="default">
                                <Award className="size-3" aria-hidden="true" />
                                Paling Populer
                              </Badge>
                            ) : null}
                          </Flex>

                          <CardTitle className="pt-4 text-xl tracking-tight text-foreground sm:text-2xl">
                            {plan.name}
                          </CardTitle>

                          <Flex align="center" gap="xs" className="pt-1 text-muted-foreground">
                            <Users className="size-4 shrink-0" aria-hidden="true" />
                            <Typography
                              as="span"
                              variant="caption"
                              className="font-semibold text-muted-foreground"
                            >
                              {plan.schoolTarget}
                            </Typography>
                          </Flex>

                          <Box className="pt-2">
                            <RichTextContent content={plan.description} />
                          </Box>

                          <Box className="mt-4 rounded-xl border border-border bg-surface-secondary/75 p-4">
                            <Flex align="baseline" justify="between" gap="sm" wrap="wrap">
                              <Flex align="baseline" gap="xs" wrap="wrap">
                                <Typography
                                  as="span"
                                  variant="h2"
                                  className={
                                    plan.isPopular
                                      ? "tabular-nums tracking-tight text-primary-text"
                                      : "tabular-nums tracking-tight text-foreground"
                                  }
                                >
                                  {plan.price.format()}
                                </Typography>
                                {!plan.price.isFree() ? (
                                  <Typography
                                    as="span"
                                    variant="caption"
                                    className="font-medium text-muted-foreground"
                                  >
                                    {BILLING_CYCLE_LABELS[plan.billingCycle]}
                                  </Typography>
                                ) : null}
                              </Flex>

                              {showMonthlyEstimate ? (
                                <Badge variant="secondary" className="tabular-nums">
                                  Setara {formatIdrRounded(plan.price.amount / 12)} / bulan
                                </Badge>
                              ) : null}
                            </Flex>
                          </Box>
                        </CardHeader>

                        <CardContent className="flex-1 px-6 pb-6 pt-0 sm:px-7">
                          <Separator className="mb-4" />
                          <Typography
                            variant="caption"
                            className="mb-3 block font-semibold text-foreground"
                          >
                            Benefit &amp; Cakupan Layanan ({plan.features.length} Poin)
                          </Typography>
                          <List className="grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2">
                            {plan.features.map((feature) => (
                              <ListItem key={feature}>
                                <Flex align="start" gap="xs">
                                  <CheckCircle2
                                    className="mt-0.5 size-4 shrink-0 text-success"
                                    aria-hidden="true"
                                  />
                                  <Typography
                                    as="span"
                                    variant="caption"
                                    className="leading-snug text-foreground/90"
                                  >
                                    {feature}
                                  </Typography>
                                </Flex>
                              </ListItem>
                            ))}
                          </List>
                        </CardContent>

                        <CardFooter className="border-t border-border bg-surface-secondary/40 p-6 sm:px-7">
                          <Button
                            size="lg"
                            className="w-full"
                            variant={plan.isPopular ? "default" : "outline"}
                            data-testid={`select-plan-btn-${plan.id}`}
                            onClick={() =>
                              onOpenInquiry(`Penawaran ${plan.name} (${plan.schoolTarget})`)
                            }
                          >
                            Pilih {plan.name}
                          </Button>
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

      <PromotionTableView rows={comparisonRows} />

      {proposalCallout ? (
        <Box className="bg-surface-secondary py-14 sm:py-16">
          <Container size="xl">
            <Reveal>
              <Card className="rounded-2xl border-border bg-card p-6 shadow-xs sm:p-10">
                <Flex direction="responsive" align="center" justify="between" gap="lg">
                  <Flex align="start" gap="md" className="max-w-2xl">
                    <Flex
                      align="center"
                      justify="center"
                      className="mt-0.5 hidden size-11 shrink-0 rounded-xl bg-secondary text-primary-text sm:flex"
                    >
                      <FileSpreadsheet className="size-5" aria-hidden="true" />
                    </Flex>
                    <Flex direction="col" gap="xs">
                      <Typography variant="h2" className="tracking-tight text-foreground">
                        {proposalCallout.title}
                      </Typography>
                      {proposalCallout.description ? (
                        <Typography variant="muted" className="text-muted-foreground">
                          {proposalCallout.description}
                        </Typography>
                      ) : null}
                    </Flex>
                  </Flex>

                  <Flex align="center" gap="sm" wrap="wrap" className="shrink-0">
                    <Button
                      size="lg"
                      onClick={() => onOpenInquiry("Permintaan Dokumen Proposal & RAB BOS")}
                    >
                      {pageContent?.primaryCtaLabel || "Minta Proposal & RAB Sekolah"}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                    <Button variant="outline" size="lg" asChild>
                      <AppLink
                        href="/layanan"
                        className="text-foreground no-underline hover:text-foreground"
                      >
                        {pageContent?.secondaryCtaLabel || "Lihat Jasa Pendampingan"}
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

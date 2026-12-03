"use client";

import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppImage } from "@/components/ui/image";
import { AppLink } from "@/components/ui/link";
import { Reveal } from "@/components/ui/reveal";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { BILLING_CYCLE_LABELS } from "@/modules/catalog/domain/pricing-plan";
import { HeroAksaventraSection } from "@/sections/promotion/components/hero-aksaventra-section";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

const FEATURE_VISUALS = [
  {
    src: "/images/feature-cbt-proctoring.jpg",
    alt: "Visual modul Aksaventra CBT Proctoring dengan perlindungan anti-cheat",
  },
  {
    src: "/images/feature-portable-hybrid.jpg",
    alt: "Visual perangkat Mini PC Local Hybrid offline-first Aksaventra",
  },
  {
    src: "/images/feature-lms-services.jpg",
    alt: "Visual sinkronisasi LMS Moodle dan bank soal sekolah",
  },
] as const;

export function PromotionHomeView() {
  const { catalog, getSiteContent, isLoading, openInquiryModal } = usePromotionContext();
  const products = catalog?.products ?? [];
  const featuredServices = (catalog?.services ?? []).slice(0, 3);
  const featuredPlans = (catalog?.pricingPlans ?? []).slice(0, 3);

  const featuresTeaser = getSiteContent("home-features-teaser");
  const servicesTeaser = getSiteContent("home-services-teaser");
  const pricingTeaser = getSiteContent("home-pricing-teaser");
  const ctaBanner = getSiteContent("home-cta-banner");

  return (
    <Box data-testid="home-overview">
      <HeroAksaventraSection />

      {/* 1. Ringkasan Visual Fitur -> CTA /fitur */}
      <Box
        as="section"
        data-testid="home-features-teaser"
        className="border-b border-border bg-surface-secondary py-16 sm:py-20 lg:py-24"
      >
        <Container size="xl">
          <Flex direction="col" gap="xl">
            <Reveal>
              <Flex direction="responsive" align="end" justify="between" gap="md">
                <Flex direction="col" gap="xs" className="max-w-2xl">
                  {featuresTeaser?.badge ? (
                    <Typography variant="caption" tone="primary" className="font-semibold">
                      {featuresTeaser.badge}
                    </Typography>
                  ) : null}
                  <Typography variant="h2" className="tracking-tight text-foreground">
                    {featuresTeaser?.heading ?? ""}
                  </Typography>
                  {featuresTeaser?.bodyRichText ? (
                    <RichTextContent content={featuresTeaser.bodyRichText} />
                  ) : null}
                </Flex>
                <Button variant="outline" size="sm" asChild className="w-fit shrink-0">
                  <AppLink
                    href="/fitur"
                    data-testid="cta-explore-features"
                    className="text-foreground no-underline hover:text-foreground"
                  >
                    {featuresTeaser?.primaryCtaLabel || "Pelajari Detail Fitur"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </AppLink>
                </Button>
              </Flex>
            </Reveal>

            {isLoading ? (
              <Grid cols={3} gap="md">
                <CardSkeleton className="min-h-72" />
                <CardSkeleton className="min-h-72" />
                <CardSkeleton className="min-h-72" />
              </Grid>
            ) : (
              <Grid cols={3} gap="md">
                {products.slice(0, 3).map((product, index) => {
                  const visual = FEATURE_VISUALS[index] ?? FEATURE_VISUALS[0];
                  const caption = featuresTeaser?.highlights[index] ?? product.tagline;
                  const delay = index === 0 ? 0 : index === 1 ? 75 : 150;
                  return (
                    <Reveal key={product.id} delayMs={delay}>
                      <Card
                        data-testid="home-feature-card"
                        className="group flex h-full flex-col overflow-hidden rounded-2xl border-border bg-card shadow-none transition-all duration-200 hover:border-primary/50 hover:shadow-sm"
                      >
                        <Box className="overflow-hidden border-b border-border bg-surface-secondary">
                          <AppImage
                            src={visual.src}
                            alt={visual.alt}
                            width={1280}
                            height={720}
                            className="aspect-video w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        </Box>
                        <CardHeader className="p-6 pb-2">
                          <CardTitle className="text-lg tracking-tight text-foreground">
                            {product.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 px-6 pb-6 pt-0">
                          <RichTextContent content={caption} />
                        </CardContent>
                      </Card>
                    </Reveal>
                  );
                })}
              </Grid>
            )}
          </Flex>
        </Container>
      </Box>

      {/* 2. Ringkasan Visual Layanan -> CTA /layanan */}
      <Box
        as="section"
        data-testid="home-services-teaser"
        className="border-b border-border bg-background py-16 sm:py-20 lg:py-24"
      >
        <Container size="xl">
          <Grid className="grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <Card className="overflow-hidden rounded-2xl border-border bg-card p-2 shadow-xs">
                <Box className="overflow-hidden rounded-xl bg-surface-secondary">
                  <AppImage
                    src="/images/feature-lms-services.jpg"
                    alt="Ilustrasi pendampingan implementasi IT dan layanan sekolah Aksaventra"
                    width={1280}
                    height={720}
                    className="aspect-video w-full transition-transform duration-500 ease-out hover:scale-[1.02]"
                  />
                </Box>
              </Card>
            </Reveal>

            <Reveal delayMs={150} className="lg:col-span-7">
              <Flex direction="col" gap="lg">
                <Flex direction="col" gap="xs" className="max-w-2xl">
                  {servicesTeaser?.badge ? (
                    <Typography variant="caption" tone="primary" className="font-semibold">
                      {servicesTeaser.badge}
                    </Typography>
                  ) : null}
                  <Typography variant="h2" className="tracking-tight text-foreground">
                    {servicesTeaser?.heading ?? ""}
                  </Typography>
                  {servicesTeaser?.bodyRichText ? (
                    <RichTextContent content={servicesTeaser.bodyRichText} />
                  ) : null}
                </Flex>

                <Flex direction="col" gap="sm">
                  {featuredServices.map((service) => (
                    <Card
                      key={service.id}
                      className="rounded-xl border-border bg-surface-secondary/70 p-4 shadow-none transition-colors hover:border-primary/40"
                    >
                      <Flex direction="responsive" align="center" justify="between" gap="sm">
                        <Flex direction="col" gap="xs" className="min-w-0">
                          <Typography
                            variant="body"
                            className="font-semibold tracking-tight text-foreground"
                          >
                            {service.name}
                          </Typography>
                          <Flex align="center" gap="xs" className="text-muted-foreground">
                            <Clock className="size-3.5" aria-hidden="true" />
                            <Typography as="span" variant="caption">
                              {service.estimatedDuration}
                            </Typography>
                          </Flex>
                        </Flex>
                        <Typography
                          as="span"
                          variant="h4"
                          tone="primary"
                          className="shrink-0 tracking-tight"
                        >
                          {service.price.format()}
                        </Typography>
                      </Flex>
                    </Card>
                  ))}
                </Flex>

                <Box>
                  <Button variant="outline" size="lg" asChild>
                    <AppLink
                      href="/layanan"
                      data-testid="cta-explore-services"
                      className="text-foreground no-underline hover:text-foreground"
                    >
                      {servicesTeaser?.primaryCtaLabel || "Lihat Semua Layanan Sekolah"}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </AppLink>
                  </Button>
                </Box>
              </Flex>
            </Reveal>
          </Grid>
        </Container>
      </Box>

      {/* 3. Ringkasan Paket Harga -> CTA /harga */}
      <Box
        as="section"
        data-testid="home-pricing-teaser"
        className="border-b border-border bg-surface-secondary py-16 sm:py-20 lg:py-24"
      >
        <Container size="xl">
          <Flex direction="col" gap="xl">
            <Reveal>
              <Flex direction="responsive" align="end" justify="between" gap="md">
                <Flex direction="col" gap="xs" className="max-w-2xl">
                  {pricingTeaser?.badge ? (
                    <Typography variant="caption" tone="primary" className="font-semibold">
                      {pricingTeaser.badge}
                    </Typography>
                  ) : null}
                  <Typography variant="h2" className="tracking-tight text-foreground">
                    {pricingTeaser?.heading ?? ""}
                  </Typography>
                  {pricingTeaser?.bodyRichText ? (
                    <RichTextContent content={pricingTeaser.bodyRichText} />
                  ) : null}
                </Flex>
                <Button variant="outline" size="sm" asChild className="w-fit shrink-0">
                  <AppLink
                    href="/harga"
                    data-testid="cta-explore-pricing"
                    className="text-foreground no-underline hover:text-foreground"
                  >
                    {pricingTeaser?.primaryCtaLabel || "Bandingkan Semua Paket"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </AppLink>
                </Button>
              </Flex>
            </Reveal>

            <Grid cols={3} gap="md">
              {featuredPlans.map((plan, index) => {
                const delay = index === 0 ? 0 : index === 1 ? 75 : 150;
                return (
                  <Reveal key={plan.id} delayMs={delay}>
                    <Card
                      data-testid="home-pricing-card"
                      className={
                        plan.isPopular
                          ? "flex h-full flex-col justify-between rounded-2xl border-primary bg-card shadow-lg ring-2 ring-primary"
                          : "flex h-full flex-col justify-between rounded-2xl border-border bg-card shadow-none transition-colors hover:border-primary/40"
                      }
                    >
                      <CardHeader className="p-6">
                        <Flex align="center" justify="between" gap="sm">
                          <Typography
                            variant="caption"
                            className="font-semibold text-muted-foreground"
                          >
                            {plan.schoolTarget}
                          </Typography>
                          {plan.isPopular ? <Badge variant="default">Paling Populer</Badge> : null}
                        </Flex>
                        <CardTitle className="pt-2 text-lg tracking-tight text-foreground">
                          {plan.name}
                        </CardTitle>
                        <Flex align="baseline" gap="xs" className="pt-3">
                          <Typography
                            as="span"
                            variant="h2"
                            className={
                              plan.isPopular
                                ? "tracking-tight text-primary-text"
                                : "tracking-tight text-foreground"
                            }
                          >
                            {plan.price.format()}
                          </Typography>
                          <Typography as="span" variant="caption" className="text-muted-foreground">
                            {BILLING_CYCLE_LABELS[plan.billingCycle]}
                          </Typography>
                        </Flex>
                      </CardHeader>

                      <CardContent className="px-6 pb-4 pt-0">
                        <Flex direction="col" gap="xs">
                          {plan.features.slice(0, 2).map((item) => (
                            <Flex key={item} align="start" gap="xs">
                              <CheckCircle2
                                className="mt-0.5 size-4 shrink-0 text-success"
                                aria-hidden="true"
                              />
                              <Typography
                                as="span"
                                variant="caption"
                                className="text-foreground/90"
                              >
                                {item}
                              </Typography>
                            </Flex>
                          ))}
                        </Flex>
                      </CardContent>

                      <CardFooter className="p-6 pt-2">
                        <Button
                          className="w-full"
                          variant={plan.isPopular ? "default" : "outline"}
                          asChild
                        >
                          <AppLink
                            href="/harga"
                            className={
                              plan.isPopular
                                ? "text-primary-foreground no-underline hover:text-primary-foreground"
                                : "text-foreground no-underline hover:text-foreground"
                            }
                          >
                            {pricingTeaser?.secondaryCtaLabel || "Lihat Detail Benefit"}
                          </AppLink>
                        </Button>
                      </CardFooter>
                    </Card>
                  </Reveal>
                );
              })}
            </Grid>
          </Flex>
        </Container>
      </Box>

      {/* 4. Final Focused Conversion Band */}
      <Box as="section" data-testid="home-cta-banner" className="bg-background py-16 sm:py-20">
        <Container size="xl">
          <Reveal>
            <Card className="rounded-2xl border-border bg-surface-secondary p-8 shadow-xs sm:p-12">
              <Flex direction="responsive" align="center" justify="between" gap="lg">
                <Flex direction="col" gap="xs" className="max-w-2xl">
                  <Typography variant="h2" className="tracking-tight text-foreground">
                    {ctaBanner?.heading ?? ""}
                  </Typography>
                  {ctaBanner?.bodyRichText ? (
                    <RichTextContent content={ctaBanner.bodyRichText} />
                  ) : null}
                </Flex>

                <Flex align="center" gap="sm" wrap="wrap" className="shrink-0">
                  <Button
                    size="lg"
                    data-testid="home-bottom-demo-cta"
                    onClick={() => openInquiryModal("Jadwal Demo & Penawaran Aksaventra")}
                  >
                    {ctaBanner?.primaryCtaLabel || "Jadwalkan Demo"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <AppLink
                      href="/harga"
                      className="text-foreground no-underline hover:text-foreground"
                    >
                      {ctaBanner?.secondaryCtaLabel || "Lihat Paket Harga"}
                    </AppLink>
                  </Button>
                </Flex>
              </Flex>
            </Card>
          </Reveal>
        </Container>
      </Box>
    </Box>
  );
}

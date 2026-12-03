"use client";

import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppImage } from "@/components/ui/image";
import { AppLink } from "@/components/ui/link";
import { Reveal } from "@/components/ui/reveal";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Skeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

export function HeroAksaventraSection() {
  const { getSiteContent, isLoading, openInquiryModal } = usePromotionContext();
  const hero = getSiteContent("home-hero");

  const capabilityChips = (hero?.highlights ?? []).filter((item) => !item.includes("|"));
  const floatingEntry = (hero?.highlights ?? []).find((item) => item.includes("|"));
  const [floatingTitle, floatingSubtitle] = floatingEntry
    ? floatingEntry.split("|").map((part) => part.trim())
    : ["", ""];

  return (
    <Box
      as="section"
      data-testid="hero-section"
      className="border-b border-border bg-background py-14 sm:py-20 lg:py-24"
    >
      <Container size="xl">
        <Grid className="grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-6">
            {isLoading && !hero ? (
              <Flex direction="col" gap="md">
                <Skeleton className="h-7 w-44" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-20 w-5/6" />
                <Skeleton className="h-11 w-72" />
              </Flex>
            ) : (
              <Flex direction="col" gap="lg">
                <Flex direction="col" gap="md">
                  {hero?.badge ? (
                    <Badge variant="secondary" className="w-fit" data-testid="hero-badge">
                      <ShieldCheck className="size-3.5 text-primary-text" aria-hidden="true" />
                      {hero.badge}
                    </Badge>
                  ) : null}

                  <Typography
                    variant="h1"
                    data-testid="hero-heading"
                    className="max-w-xl tracking-tight text-foreground"
                  >
                    {hero?.heading ?? ""}
                  </Typography>

                  {hero?.bodyRichText ? (
                    <Box data-testid="hero-body" className="max-w-lg">
                      <RichTextContent
                        content={hero.bodyRichText}
                        className="text-base leading-relaxed text-muted-foreground sm:text-lg"
                      />
                    </Box>
                  ) : null}
                </Flex>

                <Flex align="center" gap="sm" wrap="wrap">
                  <Button
                    size="lg"
                    data-testid="hero-inquiry-cta"
                    onClick={() => openInquiryModal("Konsultasi & Demo Aksaventra untuk Sekolah")}
                  >
                    {hero?.primaryCtaLabel || "Jadwalkan Demo"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <AppLink
                      href="/fitur"
                      className="text-foreground no-underline hover:text-foreground"
                      data-testid="hero-features-cta"
                    >
                      {hero?.secondaryCtaLabel || "Eksplor Fitur"}
                    </AppLink>
                  </Button>
                </Flex>

                {capabilityChips.length > 0 ? (
                  <Flex align="center" gap="md" wrap="wrap" className="pt-1">
                    {capabilityChips.map((item) => (
                      <Flex key={item} align="center" gap="xs">
                        <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />
                        <Typography
                          as="span"
                          variant="caption"
                          className="font-medium text-muted-foreground"
                        >
                          {item}
                        </Typography>
                      </Flex>
                    ))}
                  </Flex>
                ) : null}
              </Flex>
            )}
          </Reveal>

          <Reveal delayMs={150} className="lg:col-span-6">
            <Box className="relative">
              <Card className="overflow-hidden rounded-2xl border-border bg-card p-2 shadow-sm">
                <Box className="overflow-hidden rounded-xl bg-surface-secondary">
                  <AppImage
                    src="/images/hero-cbt-ecosystem.jpg"
                    alt="Ilustrasi ekosistem ujian sekolah Aksaventra CBT Proctoring dan Mini PC Hybrid"
                    width={1280}
                    height={720}
                    priority
                    fetchPriority="high"
                    className="aspect-video w-full transition-transform duration-500 ease-out hover:scale-[1.02]"
                  />
                </Box>
              </Card>

              {floatingTitle ? (
                <Card className="animate-float-gentle mt-4 rounded-xl border-border bg-card/95 p-3.5 shadow-md sm:absolute sm:-bottom-5 sm:left-6 sm:mt-0 sm:max-w-xs">
                  <Flex align="center" gap="sm">
                    <Flex
                      align="center"
                      justify="center"
                      className="size-9 shrink-0 rounded-lg bg-success-subtle text-success"
                    >
                      <ShieldCheck className="size-5" aria-hidden="true" />
                    </Flex>
                    <Flex direction="col">
                      <Typography
                        as="span"
                        variant="caption"
                        className="font-semibold text-foreground"
                      >
                        {floatingTitle}
                      </Typography>
                      {floatingSubtitle ? (
                        <Typography as="span" variant="caption" className="text-muted-foreground">
                          {floatingSubtitle}
                        </Typography>
                      ) : null}
                    </Flex>
                  </Flex>
                </Card>
              ) : null}
            </Box>
          </Reveal>
        </Grid>
      </Container>
    </Box>
  );
}

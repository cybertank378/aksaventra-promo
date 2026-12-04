"use client";

import { ArrowRight, Box as BoxIcon, CheckCircle2, Layers } from "lucide-react";
import dynamic from "next/dynamic";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppImage } from "@/components/ui/image";
import { AppLink } from "@/components/ui/link";
import { List, ListItem } from "@/components/ui/list";
import { Reveal } from "@/components/ui/reveal";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Separator } from "@/components/ui/separator";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import type {
  ProductOverview,
  SiteContentBlock,
} from "@/modules/catalog/domain/entities/CatalogEntity";
import {
  PRODUCT_ICON_BY_KEY,
  PRODUCT_VISUAL_BY_INDEX,
} from "@/sections/promotion/atoms/PromotionDetailField";
import { PromotionCbtFeatureMatrix } from "@/sections/promotion/molecules/PromotionCbtFeatureMatrix";

const PromotionPortableCadStudio = dynamic(
  () =>
    import("@/sections/promotion/molecules/PromotionPortableCadStudio").then(
      (mod) => mod.PromotionPortableCadStudio,
    ),
  {
    ssr: false,
    loading: () => <CardSkeleton className="min-h-[540px] rounded-2xl" />,
  },
);

export interface PromotionDetailViewProps {
  readonly products: readonly ProductOverview[];
  readonly pageContent: SiteContentBlock | undefined;
  readonly isLoading: boolean;
  readonly onOpenInquiry: (topic?: string) => void;
}

export function PromotionDetailView({
  products,
  pageContent,
  isLoading,
  onOpenInquiry,
}: PromotionDetailViewProps) {
  return (
    <Box
      as="section"
      id="produk"
      data-testid="product-overview-section"
      className="bg-background py-14 sm:py-20 lg:py-24"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Reveal>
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
                <RichTextContent
                  content={pageContent.bodyRichText}
                  className="text-base leading-relaxed text-muted-foreground sm:text-lg"
                />
              ) : null}
            </Flex>
          </Reveal>

          {isLoading ? (
            <Grid className="grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
              <CardSkeleton className="min-h-80 md:col-span-2 lg:col-span-12" />
              <CardSkeleton className="min-h-80 lg:col-span-6" />
              <CardSkeleton className="min-h-80 lg:col-span-6" />
            </Grid>
          ) : products.length === 0 ? (
            <Alert variant="info">
              <AlertTitle>Informasi Aplikasi Sedang Disiapkan</AlertTitle>
              <AlertDescription>
                Belum ada modul aplikasi Aksaventra berstatus PUBLISHED pada katalog saat ini.
              </AlertDescription>
            </Alert>
          ) : (
            <Grid className="grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
              {products.map((product, index) => {
                const Icon = PRODUCT_ICON_BY_KEY[product.iconKey];
                const visual = PRODUCT_VISUAL_BY_INDEX[index] ?? PRODUCT_VISUAL_BY_INDEX[0];
                const isFeatured = index === 0;

                if (isFeatured) {
                  return (
                    <Reveal key={product.id} className="md:col-span-2 lg:col-span-12">
                      <Card
                        data-testid="product-overview-card"
                        className="group overflow-hidden rounded-2xl border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/50"
                      >
                        <Grid className="grid-cols-1 items-center lg:grid-cols-12">
                          <Box className="overflow-hidden border-b border-border bg-surface-secondary lg:col-span-5 lg:h-full lg:border-r lg:border-b-0">
                            <AppImage
                              src={visual.src}
                              alt={visual.alt}
                              width={1280}
                              height={720}
                              priority
                              fetchPriority="high"
                              className="aspect-video h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          </Box>

                          <Box className="p-6 sm:p-8 lg:col-span-7">
                            <Flex direction="col" gap="md">
                              <Flex align="center" gap="sm" wrap="wrap">
                                <Flex
                                  align="center"
                                  justify="center"
                                  className="size-11 rounded-xl bg-secondary text-primary-text"
                                >
                                  <Icon className="size-5" aria-hidden="true" />
                                </Flex>
                                <Badge variant="secondary">Modul Utama</Badge>
                                <Badge variant="success">Aktif</Badge>
                              </Flex>

                              <Flex direction="col" gap="xs">
                                <CardTitle className="text-xl tracking-tight text-foreground sm:text-2xl">
                                  {product.title}
                                </CardTitle>
                                <Typography
                                  variant="caption"
                                  tone="primary"
                                  className="font-semibold"
                                >
                                  {product.tagline}
                                </Typography>
                              </Flex>

                              <RichTextContent content={product.summary} />

                              <Separator />

                              <List className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                {product.highlights.map((highlight) => (
                                  <ListItem key={highlight}>
                                    <Flex align="start" gap="sm">
                                      <CheckCircle2
                                        className="mt-0.5 size-4 shrink-0 text-success"
                                        aria-hidden="true"
                                      />
                                      <Typography
                                        as="span"
                                        variant="caption"
                                        className="text-foreground/90"
                                      >
                                        {highlight}
                                      </Typography>
                                    </Flex>
                                  </ListItem>
                                ))}
                              </List>
                              {product.id === "prod-cbt-proctoring" ? (
                                <Box className="pt-1">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    asChild
                                    className="w-full sm:w-fit"
                                  >
                                    <AppLink
                                      href="#cbt-capabilities"
                                      data-testid="cbt-capabilities-jump-btn"
                                      className="text-foreground no-underline hover:text-foreground"
                                    >
                                      <Layers
                                        className="size-4 text-primary-text"
                                        aria-hidden="true"
                                      />
                                      Eksplorasi 7 Fitur Utama Aksaventra CBT
                                    </AppLink>
                                  </Button>
                                </Box>
                              ) : null}
                            </Flex>
                          </Box>
                        </Grid>
                      </Card>
                    </Reveal>
                  );
                }

                return (
                  <Reveal
                    key={product.id}
                    delayMs={index === 1 ? 75 : 150}
                    className="lg:col-span-6"
                  >
                    <Card
                      data-testid="product-overview-card"
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border-border bg-card shadow-none transition-all duration-200 hover:border-primary/50 hover:shadow-xs"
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

                      <CardHeader className="p-6 pb-3 sm:p-7 sm:pb-3">
                        <Flex align="center" justify="between" gap="sm">
                          <Flex
                            align="center"
                            justify="center"
                            className="size-10 rounded-xl bg-secondary text-primary-text"
                          >
                            <Icon className="size-5" aria-hidden="true" />
                          </Flex>
                          <Badge variant="outline">Aktif</Badge>
                        </Flex>
                        <CardTitle className="pt-3 text-xl tracking-tight text-foreground">
                          {product.title}
                        </CardTitle>
                        <Typography variant="caption" tone="primary" className="font-semibold">
                          {product.tagline}
                        </Typography>
                      </CardHeader>

                      <CardContent className="flex flex-1 flex-col justify-between gap-5 px-6 pb-6 pt-0 sm:px-7 sm:pb-7">
                        <RichTextContent content={product.summary} />
                        <Box>
                          <Separator className="mb-4" />
                          <List className="space-y-2.5">
                            {product.highlights.map((highlight) => (
                              <ListItem key={highlight}>
                                <Flex align="start" gap="sm">
                                  <CheckCircle2
                                    className="mt-0.5 size-4 shrink-0 text-success"
                                    aria-hidden="true"
                                  />
                                  <Typography
                                    as="span"
                                    variant="caption"
                                    className="text-foreground/90"
                                  >
                                    {highlight}
                                  </Typography>
                                </Flex>
                              </ListItem>
                            ))}
                          </List>
                          {product.id === "prod-portable-engine" ? (
                            <Box className="mt-5">
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="w-full sm:w-fit"
                              >
                                <AppLink
                                  href="#portable-cad"
                                  data-testid="portable-cad-jump-btn"
                                  className="text-foreground no-underline hover:text-foreground"
                                >
                                  <BoxIcon
                                    className="size-4 text-primary-text"
                                    aria-hidden="true"
                                  />
                                  Buka 3D CAD Studio Enclosure (240×175×42 mm)
                                </AppLink>
                              </Button>
                            </Box>
                          ) : null}
                        </Box>
                      </CardContent>
                    </Card>
                  </Reveal>
                );
              })}
            </Grid>
          )}

          <PromotionCbtFeatureMatrix />

          <Reveal delayMs={150}>
            <Flex direction="col" gap="md">
              <Flex direction="col" gap="xs" className="max-w-3xl">
                <Typography variant="caption" tone="primary" className="font-semibold">
                  ARSITEKTUR HARDWARE PORTABLE
                </Typography>
                <Typography variant="h2" className="tracking-tight text-foreground">
                  3D CAD Studio • Enclosure Portable CBT Core (500 User)
                </Typography>
                <Typography variant="body" className="text-muted-foreground">
                  Inspeksi susunan perangkat keras di dalam casing akrilik laser cut 3.0mm berukuran
                  240 × 175 × 42 mm secara interaktif melalui 4 sudut pandang (Quad POV), slider
                  Exploded View, mode X-Ray, serta kartu detail setiap komponen.
                </Typography>
              </Flex>

              <PromotionPortableCadStudio />
            </Flex>
          </Reveal>

          <Reveal delayMs={150}>
            <Card className="rounded-2xl border-border bg-surface-secondary p-6 sm:p-8">
              <Flex direction="responsive" align="center" justify="between" gap="md">
                <Flex direction="col" gap="xs">
                  {pageContent?.highlights[0] ? (
                    <Typography variant="h3" className="tracking-tight text-foreground">
                      {pageContent.highlights[0]}
                    </Typography>
                  ) : null}
                  {pageContent?.highlights[1] ? (
                    <RichTextContent content={pageContent.highlights[1]} />
                  ) : null}
                </Flex>
                <Flex align="center" gap="sm" wrap="wrap" className="shrink-0">
                  <Button
                    size="lg"
                    onClick={() => onOpenInquiry("Permintaan Demo Fitur Aksaventra")}
                  >
                    {pageContent?.primaryCtaLabel || "Jadwalkan Demo"}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <AppLink
                      href="/harga"
                      className="text-foreground no-underline hover:text-foreground"
                    >
                      {pageContent?.secondaryCtaLabel || "Lihat Paket Harga"}
                    </AppLink>
                  </Button>
                </Flex>
              </Flex>
            </Card>
          </Reveal>
        </Flex>
      </Container>
    </Box>
  );
}

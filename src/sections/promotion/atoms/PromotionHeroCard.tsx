"use client";

import { ArrowRight, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { AppImage } from "@/components/ui/image";
import { AppLink } from "@/components/ui/link";
import { Reveal } from "@/components/ui/reveal";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Typography } from "@/components/ui/typography";
import type { ProductOverview } from "@/modules/catalog/domain/entities/CatalogEntity";

export interface PromotionMetricTileProps {
  readonly label: string;
  readonly value: string;
  readonly tone?: "default" | "primary";
}

export function PromotionMetricTile({ label, value, tone = "default" }: PromotionMetricTileProps) {
  return (
    <Box className="rounded-xl border border-border bg-surface-secondary px-4 py-3">
      <Typography variant="caption" className="block text-muted-foreground">
        {label}
      </Typography>
      <Typography
        variant="h4"
        tone={tone === "primary" ? "primary" : "default"}
        className="mt-0.5 tabular-nums tracking-tight"
      >
        {value}
      </Typography>
    </Box>
  );
}

export interface PromotionHeroCardProps {
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly footerLabel?: string;
  readonly footerBadge?: string;
  readonly floatingTitle?: string;
  readonly floatingSubtitle?: string;
  readonly priority?: boolean;
}

export function PromotionHeroCard({
  imageSrc,
  imageAlt,
  footerLabel,
  footerBadge,
  floatingTitle,
  floatingSubtitle,
  priority = true,
}: PromotionHeroCardProps) {
  return (
    <Box className="relative">
      <Card className="overflow-hidden rounded-2xl border-border bg-card p-2 shadow-sm">
        <Box className="overflow-hidden rounded-xl bg-surface-secondary">
          <AppImage
            src={imageSrc}
            alt={imageAlt}
            width={1280}
            height={720}
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            className="aspect-video w-full transition-transform duration-500 ease-out hover:scale-[1.02]"
          />
        </Box>
        {footerLabel || footerBadge ? (
          <Flex align="center" justify="between" gap="sm" wrap="wrap" className="px-3 pt-3 pb-1.5">
            {footerLabel ? (
              <Flex align="center" gap="xs">
                <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
                <Typography variant="caption" className="font-semibold text-foreground">
                  {footerLabel}
                </Typography>
              </Flex>
            ) : null}
            {footerBadge ? <Badge variant="secondary">{footerBadge}</Badge> : null}
          </Flex>
        ) : null}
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
              <Typography as="span" variant="caption" className="font-semibold text-foreground">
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
  );
}

export interface PromotionFeatureTeaserCardProps {
  readonly product: ProductOverview;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly caption: string;
  readonly delayMs: 0 | 75 | 150 | 225;
}

export function PromotionFeatureTeaserCard({
  product,
  imageSrc,
  imageAlt,
  caption,
  delayMs,
}: PromotionFeatureTeaserCardProps) {
  return (
    <Reveal delayMs={delayMs}>
      <Card
        data-testid="home-feature-card"
        className="group flex h-full flex-col overflow-hidden rounded-2xl border-border bg-card shadow-none transition-all duration-200 hover:border-primary/50 hover:shadow-sm"
      >
        <Box className="overflow-hidden border-b border-border bg-surface-secondary">
          <AppImage
            src={imageSrc}
            alt={imageAlt}
            width={1280}
            height={720}
            className="aspect-video w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Box>
        <CardHeader className="p-6 pb-2">
          <CardTitle className="text-lg tracking-tight text-foreground">{product.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 px-6 pb-4 pt-0">
          <RichTextContent content={caption} />
        </CardContent>
        {product.id === "prod-portable-engine" ? (
          <CardFooter className="border-t border-border/70 px-6 py-3.5">
            <AppLink
              href="/fitur#portable-cad"
              data-testid="home-portable-cad-link"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-text no-underline hover:underline"
            >
              Lihat Blueprint 3D CAD (240×175×42 mm)
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </AppLink>
          </CardFooter>
        ) : null}
      </Card>
    </Reveal>
  );
}

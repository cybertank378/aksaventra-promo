"use client";

import { CheckCircle2, Layers } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { List, ListItem } from "@/components/ui/list";
import { Reveal } from "@/components/ui/reveal";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";
import {
  CBT_ARCHITECTURE_OVERVIEW,
  CBT_CORE_FEATURE_PILLARS,
  type CbtFeaturePillar,
} from "@/sections/promotion/atoms/PromotionCbtFeaturesData";

interface PillarCardProps {
  readonly pillar: CbtFeaturePillar;
  readonly isFullWidth: boolean;
}

function CbtPillarCard({ pillar, isFullWidth }: PillarCardProps) {
  const Icon = pillar.icon;

  return (
    <Card
      data-testid={`cbt-pillar-card-${pillar.id}`}
      className={cn(
        "flex h-full flex-col rounded-2xl border-border bg-card shadow-xs transition-all duration-200 hover:border-primary/40",
        isFullWidth && "border-primary/25 bg-surface-secondary",
      )}
    >
      <CardHeader className="p-6 pb-4">
        <Flex align="center" justify="between" gap="sm" wrap="wrap">
          <Flex align="center" gap="sm">
            <Flex
              align="center"
              justify="center"
              className="size-10 shrink-0 rounded-xl bg-secondary text-primary-text"
            >
              <Icon className="size-5" aria-hidden="true" />
            </Flex>
            <Badge variant="outline" className="font-mono text-xs font-semibold">
              Pilar {pillar.numberLabel}
            </Badge>
          </Flex>
          <Badge variant="secondary">{pillar.accentTag}</Badge>
        </Flex>

        <CardTitle className="pt-3 text-lg tracking-tight text-foreground sm:text-xl">
          {pillar.title}
        </CardTitle>
        <Typography variant="caption" className="text-muted-foreground">
          {pillar.description}
        </Typography>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4 px-6 pt-0 pb-6">
        <Separator />
        <List
          className={cn("grid gap-3.5", isFullWidth ? "grid-cols-1 md:grid-cols-3" : "grid-cols-1")}
        >
          {pillar.items.map((item) => (
            <ListItem
              key={item.title}
              className={cn(isFullWidth && "rounded-xl border border-border/80 bg-card p-4")}
            >
              <Flex align="start" gap="sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <Box className="min-w-0 flex-1">
                  <Typography
                    as="span"
                    variant="caption"
                    className="block font-semibold text-foreground"
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    as="span"
                    variant="caption"
                    className="mt-0.5 block leading-relaxed text-muted-foreground"
                  >
                    {item.description}
                  </Typography>

                  {item.subItems && item.subItems.length > 0 ? (
                    <List className="mt-2.5 space-y-1.5 rounded-lg border border-border/70 bg-surface-secondary p-3">
                      {item.subItems.map((subItem) => (
                        <ListItem key={subItem}>
                          <Flex align="start" gap="xs">
                            <Box
                              as="span"
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary"
                            />
                            <Typography as="span" variant="caption" className="text-foreground/90">
                              {subItem}
                            </Typography>
                          </Flex>
                        </ListItem>
                      ))}
                    </List>
                  ) : null}
                </Box>
              </Flex>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

/**
 * Showcase interaktif 7 pilar fitur utama sistem ujian Aksaventra CBT pada halaman /fitur.
 */
export function PromotionCbtFeatureMatrix() {
  const [selectedPillarId, setSelectedPillarId] = useState<string>("ALL");

  const visiblePillars =
    selectedPillarId === "ALL"
      ? CBT_CORE_FEATURE_PILLARS
      : CBT_CORE_FEATURE_PILLARS.filter((pillar) => pillar.id === selectedPillarId);

  return (
    <Box
      id="cbt-capabilities"
      data-testid="cbt-capabilities-section"
      className="scroll-mt-24 rounded-3xl border border-border bg-surface-secondary/70 p-6 sm:p-8 lg:p-10"
    >
      <Flex direction="col" gap="lg">
        <Reveal>
          <Flex direction="col" gap="sm">
            <Flex align="center" gap="xs" wrap="wrap">
              <Layers className="size-4 text-primary-text" aria-hidden="true" />
              <Typography variant="caption" tone="primary" className="font-semibold">
                {CBT_ARCHITECTURE_OVERVIEW.badge}
              </Typography>
            </Flex>

            <Typography variant="h2" className="tracking-tight text-foreground">
              {CBT_ARCHITECTURE_OVERVIEW.title}
            </Typography>

            <Typography variant="body" className="max-w-4xl leading-relaxed text-muted-foreground">
              {CBT_ARCHITECTURE_OVERVIEW.summary}
            </Typography>

            <Flex align="center" gap="xs" wrap="wrap" className="pt-1">
              {CBT_ARCHITECTURE_OVERVIEW.techBadges.map((badgeLabel) => (
                <Badge key={badgeLabel} variant="outline" className="bg-card">
                  {badgeLabel}
                </Badge>
              ))}
            </Flex>
          </Flex>
        </Reveal>

        <Flex align="center" gap="xs" wrap="wrap" data-testid="cbt-pillar-filters">
          <Button
            type="button"
            size="sm"
            variant={selectedPillarId === "ALL" ? "default" : "outline"}
            onClick={() => setSelectedPillarId("ALL")}
            data-testid="cbt-filter-all"
          >
            Semua 7 Pilar
          </Button>
          {CBT_CORE_FEATURE_PILLARS.map((pillar) => {
            const active = selectedPillarId === pillar.id;
            return (
              <Button
                key={pillar.id}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => setSelectedPillarId(pillar.id)}
                data-testid={`cbt-filter-${pillar.id}`}
              >
                {pillar.shortTabLabel}
              </Button>
            );
          })}
        </Flex>

        <Grid className="grid-cols-1 gap-5 lg:grid-cols-12">
          {visiblePillars.map((pillar) => {
            const isFullWidth =
              selectedPillarId !== "ALL" || pillar.id === "infrastruktur-performa";
            return (
              <Box key={pillar.id} className={isFullWidth ? "lg:col-span-12" : "lg:col-span-6"}>
                <CbtPillarCard pillar={pillar} isFullWidth={isFullWidth} />
              </Box>
            );
          })}
        </Grid>
      </Flex>
    </Box>
  );
}

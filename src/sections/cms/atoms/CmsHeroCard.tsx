"use client";

import { ArrowRight } from "lucide-react";
import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Typography } from "@/components/ui/typography";

export interface CmsHeroCardProps {
  readonly label: string;
  readonly value: number;
  readonly caption: string;
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly badges?: ReadonlyArray<{
    readonly label: string;
    readonly variant: "secondary" | "success" | "warning" | "outline";
  }>;
}

export function CmsHeroCard({ label, value, caption, icon: Icon, badges }: CmsHeroCardProps) {
  return (
    <Card>
      <CardContent className="pt-5">
        <Flex align="center" justify="between" gap="sm">
          <Typography variant="caption" className="font-semibold uppercase tracking-wide">
            {label}
          </Typography>
          <Icon className="size-4 text-primary-text" aria-hidden="true" />
        </Flex>
        <Flex align="baseline" gap="sm" className="mt-2" wrap="wrap">
          <Typography variant="h2" className="tabular-nums">
            {value}
          </Typography>
          {badges?.map((badge) => (
            <Badge key={badge.label} variant={badge.variant}>
              {badge.label}
            </Badge>
          ))}
        </Flex>
        <Typography variant="caption" className="mt-1 block">
          {caption}
        </Typography>
      </CardContent>
    </Card>
  );
}

export interface CmsQuickModuleCardProps {
  readonly title: string;
  readonly description: string;
  readonly badgeText: string;
  readonly badgeVariant: "secondary" | "success" | "warning" | "outline";
  readonly onOpen: () => void;
}

export function CmsQuickModuleCard({
  title,
  description,
  badgeText,
  badgeVariant,
  onOpen,
}: CmsQuickModuleCardProps) {
  return (
    <Card className="flex flex-col justify-between rounded-2xl border-border bg-card shadow-none transition-all duration-150 hover:border-primary/50 hover:shadow-xs">
      <CardHeader>
        <Flex align="center" justify="between" gap="sm">
          <CardTitle className="text-lg tracking-tight text-foreground">{title}</CardTitle>
          <Badge variant={badgeVariant}>{badgeText}</Badge>
        </Flex>
        <CardDescription className="text-muted-foreground">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" size="sm" onClick={onOpen}>
          Buka Modul
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  );
}

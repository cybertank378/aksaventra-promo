"use client";

import { ArrowRight } from "lucide-react";
import type * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";

export interface PortalHeroCardProps {
  readonly label: string;
  readonly value: number;
  readonly caption: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

export function PortalHeroCard({ label, value, caption, icon: Icon }: PortalHeroCardProps) {
  return (
    <Card className="rounded-2xl border-border bg-card shadow-none">
      <CardContent className="p-5">
        <Flex align="center" justify="between" gap="sm">
          <Typography variant="caption" className="font-semibold text-muted-foreground">
            {label}
          </Typography>
          <Flex
            align="center"
            justify="center"
            className="size-8 rounded-lg bg-secondary text-primary-text"
          >
            <Icon className="size-4" aria-hidden="true" />
          </Flex>
        </Flex>
        <Typography variant="h2" className="mt-2 tabular-nums text-foreground">
          {value}
        </Typography>
        <Typography variant="caption" className="mt-1">
          {caption}
        </Typography>
      </CardContent>
    </Card>
  );
}

export interface PortalQuickActionCardProps {
  readonly badgeText: string;
  readonly badgeVariant: "secondary" | "success";
  readonly title: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly ctaVariant?: "default" | "outline";
  readonly icon: React.ComponentType<{ className?: string }>;
  readonly iconClassName?: string;
  readonly highlighted?: boolean;
  readonly testId?: string;
  readonly onAction: () => void;
}

export function PortalQuickActionCard({
  badgeText,
  badgeVariant,
  title,
  description,
  ctaLabel,
  ctaVariant = "default",
  icon: Icon,
  iconClassName,
  highlighted = false,
  testId,
  onAction,
}: PortalQuickActionCardProps) {
  return (
    <Card
      className={cn(
        "flex flex-col justify-between rounded-2xl bg-card shadow-none transition-all duration-150 hover:border-primary/50 hover:shadow-xs",
        highlighted ? "border-primary/25" : "border-border",
      )}
    >
      <CardHeader>
        <Flex align="center" justify="between" gap="sm">
          <Badge variant={badgeVariant}>{badgeText}</Badge>
          <Icon className={cn("size-5", iconClassName)} aria-hidden="true" />
        </Flex>
        <CardTitle className="pt-1 text-xl text-foreground">{title}</CardTitle>
        <CardDescription className="leading-relaxed">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant={ctaVariant} data-testid={testId} onClick={onAction}>
          {ctaLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  );
}

"use client";

import {
  Cpu,
  Database,
  GraduationCap,
  Layers,
  RefreshCw,
  Server,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type * as React from "react";
import { Box } from "@/components/ui/box";
import { Flex } from "@/components/ui/flex";
import { Typography } from "@/components/ui/typography";
import type { PricingPlan } from "@/modules/catalog/domain/entities/CatalogEntity";
import type {
  ProductIconKey,
  SchoolServiceCategory,
} from "@/modules/catalog/domain/value-objects/CatalogCode";

export type ServiceCategoryFilter = "ALL" | SchoolServiceCategory;
export type ServiceSortOrder = "default" | "price-asc" | "price-desc";
export type DeploymentFilter = "ALL" | "CLOUD" | "HYBRID";

export interface ServiceCategoryVisualMeta {
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly deliveryMode: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

export const SERVICE_CATEGORY_VISUALS: Record<SchoolServiceCategory, ServiceCategoryVisualMeta> = {
  INSTALASI_SERVER: {
    imageSrc: "/images/feature-portable-hybrid.jpg",
    imageAlt: "Ilustrasi instalasi server ujian Cloud VPS dan Mini PC Local Hybrid sekolah",
    deliveryMode: "Remote / On-Site",
    icon: Server,
  },
  PELATIHAN_GURU: {
    imageSrc: "/images/service-teacher-training.jpg",
    imageAlt: "Ilustrasi workshop pelatihan operator lab dan proktor ujian sekolah",
    deliveryMode: "Workshop Praktik",
    icon: GraduationCap,
  },
  MIGRASI_BANK_SOAL: {
    imageSrc: "/images/service-question-migration.jpg",
    imageAlt: "Ilustrasi migrasi bank soal HOTS/AKM dan impor data akademik sekolah",
    deliveryMode: "Terverifikasi Format",
    icon: Database,
  },
  MAINTENANCE: {
    imageSrc: "/images/feature-cbt-proctoring.jpg",
    imageAlt: "Ilustrasi pemeliharaan sistem, backup cloud harian, dan monitoring hari-H ujian",
    deliveryMode: "Siaga Hari-H Ujian",
    icon: Wrench,
  },
};

export const PRODUCT_ICON_BY_KEY: Record<
  ProductIconKey,
  React.ComponentType<{ className?: string }>
> = {
  "shield-check": ShieldCheck,
  server: Server,
  "refresh-cw": RefreshCw,
  cpu: Cpu,
  layers: Layers,
  "graduation-cap": GraduationCap,
};

export const PRODUCT_VISUAL_BY_INDEX = [
  {
    src: "/images/feature-cbt-proctoring.jpg",
    alt: "Visual arsitektur Aksaventra CBT Proctoring",
  },
  {
    src: "/images/feature-portable-hybrid.jpg",
    alt: "Visual perangkat Mini PC Local Hybrid Aksaventra",
  },
  {
    src: "/images/feature-lms-services.jpg",
    alt: "Visual integrasi Aksaventra LMS Sync",
  },
] as const;

export interface PlanDeploymentMeta {
  readonly supportsCloud: boolean;
  readonly supportsHybrid: boolean;
  readonly label: string;
  readonly mode: "cloud" | "hybrid" | "flexible";
}

export function classifyPlanDeployment(plan: PricingPlan): PlanDeploymentMeta {
  const haystack = `${plan.name} ${plan.schoolTarget} ${plan.description}`.toLowerCase();
  const hasCloud = haystack.includes("vps") || haystack.includes("cloud");
  const hasHybrid =
    haystack.includes("mini pc") || haystack.includes("hybrid") || haystack.includes("beli putus");

  if (hasCloud && hasHybrid) {
    return {
      supportsCloud: true,
      supportsHybrid: true,
      label: "Cloud VPS / Mini PC Hybrid",
      mode: "flexible",
    };
  }
  if (hasHybrid) {
    return {
      supportsCloud: false,
      supportsHybrid: true,
      label: "Mini PC Local Hybrid (Hak Milik)",
      mode: "hybrid",
    };
  }
  return {
    supportsCloud: true,
    supportsHybrid: false,
    label: "Cloud VPS Terisolasi",
    mode: "cloud",
  };
}

export function formatIdrRounded(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export interface ParsedHighlight {
  readonly title: string;
  readonly description: string;
}

export function parseHighlightPairs(highlights: readonly string[]): readonly ParsedHighlight[] {
  return highlights
    .map((entry) => {
      const [rawTitle, ...rest] = entry.split("|");
      return {
        title: (rawTitle ?? "").trim(),
        description: rest.join("|").trim(),
      };
    })
    .filter((item) => item.title.length > 0);
}

export interface PromotionDetailFieldProps {
  readonly label: string;
  readonly value: string;
  readonly tone?: "default" | "primary";
  readonly icon?: React.ReactNode;
}

export function PromotionDetailField({
  label,
  value,
  tone = "default",
  icon,
}: PromotionDetailFieldProps) {
  return (
    <Box className="rounded-xl border border-border bg-surface-secondary p-3.5">
      <Typography variant="caption" className="block text-muted-foreground">
        {label}
      </Typography>
      {icon ? (
        <Flex align="center" gap="xs" className="mt-1">
          {icon}
          <Typography variant="body" className="font-semibold text-foreground">
            {value}
          </Typography>
        </Flex>
      ) : (
        <Typography
          variant="h4"
          tone={tone === "primary" ? "primary" : "default"}
          className="mt-1 tabular-nums"
        >
          {value}
        </Typography>
      )}
    </Box>
  );
}

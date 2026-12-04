"use client";

import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { Typography } from "@/components/ui/typography";
import type { CadComponentSpec } from "@/sections/promotion/atoms/PromotionCadSpecs";

export interface PromotionCadInspectorProps {
  readonly spec: CadComponentSpec | null;
  readonly onClose: () => void;
}

/**
 * Kartu inspektor spesifikasi komponen hardware/enclosure pada 3D CAD Studio.
 */
export function PromotionCadInspector({ spec, onClose }: PromotionCadInspectorProps) {
  if (!spec) {
    return null;
  }

  return (
    <Card
      data-testid="cad-inspector-card"
      className="pointer-events-auto absolute top-14 right-3 z-20 w-[calc(100%-1.5rem)] max-w-80 rounded-xl border-sky-400/50 bg-slate-900/95 p-3.5 text-slate-100 shadow-2xl backdrop-blur-md sm:right-4"
    >
      <Flex direction="col" gap="xs">
        <Flex align="start" justify="between" gap="sm">
          <Box className="min-w-0">
            <Badge
              variant="secondary"
              className="border border-sky-500/30 bg-sky-500/20 font-mono text-[10px] tracking-wider text-sky-300 uppercase"
            >
              {spec.category}
            </Badge>
            <Typography variant="h4" className="mt-1.5 text-sm font-bold text-white">
              {spec.title}
            </Typography>
          </Box>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Tutup inspektor komponen"
            onClick={onClose}
            className="size-7 shrink-0 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </Flex>

        <Typography variant="caption" className="font-mono text-amber-300">
          {spec.dims}
        </Typography>

        <Typography variant="caption" className="leading-relaxed text-slate-300">
          {spec.desc}
        </Typography>

        <Grid cols={2} gap="sm" className="border-t border-slate-700/80 pt-2.5">
          {Object.entries(spec.specs).map(([key, value]) => (
            <Box
              key={key}
              className="min-w-0 rounded-md border border-slate-800 bg-slate-950/80 px-2 py-1.5 font-mono"
            >
              <Typography
                as="span"
                variant="caption"
                className="block text-[9px] text-slate-400 uppercase"
              >
                {key}
              </Typography>
              <Typography
                as="span"
                variant="caption"
                className="block truncate text-[11px] font-semibold text-slate-100"
              >
                {value}
              </Typography>
            </Box>
          ))}
        </Grid>
      </Flex>
    </Card>
  );
}

export interface PromotionCadHoverTooltipProps {
  readonly title: string | null;
  readonly x: number;
  readonly y: number;
}

/**
 * Tooltip melayang saat kursor menyorot mesh komponen di canvas 3D CAD.
 */
export function PromotionCadHoverTooltip({ title, x, y }: PromotionCadHoverTooltipProps) {
  if (!title) {
    return null;
  }

  return (
    <Box
      style={{ left: `${x + 14}px`, top: `${y + 14}px` }}
      className="pointer-events-none fixed z-50 rounded-lg border border-sky-400/60 bg-slate-950/95 px-2.5 py-1.5 text-xs shadow-xl"
    >
      <Typography as="span" variant="caption" className="block font-semibold text-white">
        {title}
      </Typography>
      <Typography as="span" variant="caption" className="block font-mono text-[10px] text-sky-300">
        Klik untuk detail spesifikasi
      </Typography>
    </Box>
  );
}

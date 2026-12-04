"use client";

import { Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppImage } from "@/components/ui/image";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Separator } from "@/components/ui/separator";
import type { SchoolService } from "@/modules/catalog/domain/entities/CatalogEntity";
import { SCHOOL_SERVICE_CATEGORY_LABELS } from "@/modules/catalog/domain/value-objects/CatalogCode";
import {
  PromotionDetailField,
  SERVICE_CATEGORY_VISUALS,
} from "@/sections/promotion/atoms/PromotionDetailField";

export interface PromotionDetailCardProps {
  readonly service: SchoolService | null;
  readonly onClose: () => void;
  readonly onInquire: (topic: string) => void;
}

export function PromotionDetailCard({ service, onClose, onInquire }: PromotionDetailCardProps) {
  const visual = service ? SERVICE_CATEGORY_VISUALS[service.category] : null;
  const CategoryIcon = visual?.icon;

  return (
    <Dialog
      open={service !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-xl" data-testid="service-detail-dialog">
        {service && visual ? (
          <Flex direction="col" gap="md">
            <Box className="overflow-hidden rounded-xl border border-border bg-surface-secondary">
              <AppImage
                src={visual.imageSrc}
                alt={visual.imageAlt}
                width={1280}
                height={720}
                className="aspect-video w-full"
              />
            </Box>

            <DialogHeader>
              <Flex align="center" gap="sm" wrap="wrap" className="pb-1">
                {CategoryIcon ? (
                  <Flex
                    align="center"
                    justify="center"
                    className="size-7 rounded-md bg-secondary text-primary-text"
                  >
                    <CategoryIcon className="size-3.5" aria-hidden="true" />
                  </Flex>
                ) : null}
                <Badge variant="secondary">
                  {SCHOOL_SERVICE_CATEGORY_LABELS[service.category]}
                </Badge>
                <Badge variant="success">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  {visual.deliveryMode}
                </Badge>
              </Flex>
              <DialogTitle className="text-xl tracking-tight">{service.name}</DialogTitle>
              <DialogDescription asChild>
                <Box className="pt-2">
                  <RichTextContent content={service.shortDescription} />
                </Box>
              </DialogDescription>
            </DialogHeader>

            <Separator />

            <Grid cols={2} gap="sm">
              <PromotionDetailField
                label="Estimasi Durasi Pengerjaan"
                value={service.estimatedDuration}
                icon={<Clock className="size-4 shrink-0 text-primary-text" aria-hidden="true" />}
              />
              <PromotionDetailField
                label="Estimasi Investasi Sekolah"
                value={service.price.format()}
                tone="primary"
              />
            </Grid>

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Tutup
              </Button>
              <Button onClick={() => onInquire(`Permintaan Jasa: ${service.name}`)}>
                Ajukan Konsultasi Layanan
              </Button>
            </DialogFooter>
          </Flex>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

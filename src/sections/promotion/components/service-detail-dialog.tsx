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
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import { SCHOOL_SERVICE_CATEGORY_LABELS } from "@/modules/catalog/domain/school-service";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

export function ServiceDetailDialog() {
  const { selectedServiceDetail, closeServiceDetail, openInquiryModal } = usePromotionContext();

  return (
    <Dialog
      open={selectedServiceDetail !== null}
      onOpenChange={(open) => {
        if (!open) {
          closeServiceDetail();
        }
      }}
    >
      <DialogContent data-testid="service-detail-dialog">
        {selectedServiceDetail ? (
          <Flex direction="col" gap="md">
            <DialogHeader>
              <Flex align="center" gap="sm" wrap="wrap" className="pb-1">
                <Badge variant="secondary">
                  {SCHOOL_SERVICE_CATEGORY_LABELS[selectedServiceDetail.category]}
                </Badge>
                <Badge variant="success">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  Tersedia untuk Sekolah
                </Badge>
              </Flex>
              <DialogTitle>{selectedServiceDetail.name}</DialogTitle>
              <DialogDescription asChild>
                <Box className="pt-1">
                  <RichTextContent content={selectedServiceDetail.shortDescription} />
                </Box>
              </DialogDescription>
            </DialogHeader>

            <Separator />

            <Flex direction="col" gap="sm">
              <Flex align="center" justify="between" gap="sm">
                <Typography variant="caption">Estimasi Durasi Pengerjaan</Typography>
                <Flex align="center" gap="xs">
                  <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
                  <Typography variant="body" className="font-semibold">
                    {selectedServiceDetail.estimatedDuration}
                  </Typography>
                </Flex>
              </Flex>
              <Flex align="center" justify="between" gap="sm">
                <Typography variant="caption">Estimasi Investasi Sekolah</Typography>
                <Typography variant="h4" tone="primary">
                  {selectedServiceDetail.price.format()}
                </Typography>
              </Flex>
            </Flex>

            <DialogFooter>
              <Button variant="outline" onClick={closeServiceDetail}>
                Tutup
              </Button>
              <Button
                onClick={() => openInquiryModal(`Permintaan Jasa: ${selectedServiceDetail.name}`)}
              >
                Ajukan Konsultasi Layanan
              </Button>
            </DialogFooter>
          </Flex>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

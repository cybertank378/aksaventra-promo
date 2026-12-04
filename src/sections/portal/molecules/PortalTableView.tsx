"use client";

import { Handshake, Presentation } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import type { CustomerInquirySummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryRequestType } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import { PortalDetailCard } from "@/sections/portal/molecules/PortalDetailCard";

export interface PortalTableViewProps {
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: CustomerInquirySummary;
  readonly isLoading: boolean;
  readonly onOpenDemo: () => void;
  readonly onOpenPartnership: () => void;
}

export function PortalTableView({
  inquiries,
  summary,
  isLoading,
  onOpenDemo,
  onOpenPartnership,
}: PortalTableViewProps) {
  const [typeFilter, setTypeFilter] = useState<"ALL" | InquiryRequestType>("ALL");

  const filtered = useMemo(() => {
    if (typeFilter === "ALL") {
      return inquiries;
    }
    return inquiries.filter((item) => item.requestType === typeFilter);
  }, [inquiries, typeFilter]);

  return (
    <Flex direction="col" gap="lg" className="min-w-0">
      <Flex direction="responsive" align="center" justify="between" gap="sm">
        <Flex align="center" gap="xs" wrap="wrap">
          <Button
            size="sm"
            variant={typeFilter === "ALL" ? "default" : "outline"}
            aria-pressed={typeFilter === "ALL"}
            data-testid="portal-filter-all"
            onClick={() => setTypeFilter("ALL")}
          >
            Semua ({summary.total})
          </Button>
          <Button
            size="sm"
            variant={typeFilter === "DEMO" ? "default" : "outline"}
            aria-pressed={typeFilter === "DEMO"}
            data-testid="portal-filter-demo"
            onClick={() => setTypeFilter("DEMO")}
          >
            Pengajuan Demo ({summary.demoCount})
          </Button>
          <Button
            size="sm"
            variant={typeFilter === "PARTNERSHIP" ? "default" : "outline"}
            aria-pressed={typeFilter === "PARTNERSHIP"}
            data-testid="portal-filter-partnership"
            onClick={() => setTypeFilter("PARTNERSHIP")}
          >
            Kerja Sama &amp; RAB ({summary.partnershipCount})
          </Button>
        </Flex>

        <Flex align="center" gap="xs" wrap="wrap">
          <Button size="sm" variant="outline" onClick={onOpenDemo}>
            <Presentation className="size-3.5" aria-hidden="true" />
            Ajukan Demo
          </Button>
          <Button size="sm" onClick={onOpenPartnership}>
            <Handshake className="size-3.5" aria-hidden="true" />
            Ajukan Kerja Sama
          </Button>
        </Flex>
      </Flex>

      {isLoading && inquiries.length === 0 ? (
        <Flex direction="col" gap="md">
          <CardSkeleton className="h-44" />
          <CardSkeleton className="h-44" />
        </Flex>
      ) : filtered.length === 0 ? (
        <Card className="rounded-2xl border-dashed border-border bg-card shadow-none">
          <CardContent className="py-12 text-center">
            <Typography variant="h4" className="text-foreground">
              Belum Ada Riwayat Pengajuan
            </Typography>
            <Typography variant="muted" className="mx-auto mt-2 max-w-md">
              Ajukan jadwal demo produk atau penawaran kerja sama sekolah untuk mulai melacak status
              tindak lanjut tim Aksaventra di halaman ini.
            </Typography>
            <Flex align="center" justify="center" gap="sm" className="mt-5" wrap="wrap">
              <Button onClick={onOpenDemo}>Ajukan Demo Sekarang</Button>
              <Button variant="outline" onClick={onOpenPartnership}>
                Ajukan Kerja Sama &amp; RAB
              </Button>
            </Flex>
          </CardContent>
        </Card>
      ) : (
        <Flex direction="col" gap="md">
          {filtered.map((item) => (
            <PortalDetailCard key={item.id} inquiry={item} />
          ))}
        </Flex>
      )}
    </Flex>
  );
}

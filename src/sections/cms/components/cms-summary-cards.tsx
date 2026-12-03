"use client";

import { Boxes, Briefcase, Inbox, Tags } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { useCmsContext } from "@/sections/cms/context/cms-context";

export function CmsSummaryCards() {
  const { catalogSummary, inquirySummary, isLoadingData } = useCmsContext();

  if (isLoadingData && !catalogSummary) {
    return (
      <Grid cols={4} gap="sm" data-testid="cms-summary-skeleton">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </Grid>
    );
  }

  const totalProducts = catalogSummary?.totalProducts ?? 0;
  const totalServices = catalogSummary?.totalServices ?? 0;
  const publishedServices = catalogSummary?.publishedServices ?? 0;
  const draftServices = catalogSummary?.draftServices ?? 0;
  const totalPlans = catalogSummary?.totalPricingPlans ?? 0;
  const publishedPlans = catalogSummary?.publishedPricingPlans ?? 0;
  const totalInquiries = inquirySummary?.total ?? 0;
  const newInquiries = inquirySummary?.newCount ?? 0;

  return (
    <Grid cols={4} gap="sm" data-testid="cms-summary-cards">
      <Card>
        <CardContent className="pt-5">
          <Flex align="center" justify="between" gap="sm">
            <Typography variant="caption" className="font-semibold uppercase tracking-wide">
              Modul Produk
            </Typography>
            <Boxes className="size-4 text-primary-text" aria-hidden="true" />
          </Flex>
          <Typography variant="h2" className="mt-2 tabular-nums">
            {totalProducts}
          </Typography>
          <Typography variant="caption" className="mt-1 block">
            Pilar ekosistem aplikasi Aksaventra
          </Typography>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5">
          <Flex align="center" justify="between" gap="sm">
            <Typography variant="caption" className="font-semibold uppercase tracking-wide">
              Jasa Sekolah
            </Typography>
            <Briefcase className="size-4 text-primary-text" aria-hidden="true" />
          </Flex>
          <Flex align="baseline" gap="sm" className="mt-2">
            <Typography variant="h2" className="tabular-nums">
              {totalServices}
            </Typography>
            <Badge variant="success">{publishedServices} Tayang</Badge>
            {draftServices > 0 ? <Badge variant="warning">{draftServices} Draft</Badge> : null}
          </Flex>
          <Typography variant="caption" className="mt-1 block">
            Kontrol visibilitas instan ke publik
          </Typography>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5">
          <Flex align="center" justify="between" gap="sm">
            <Typography variant="caption" className="font-semibold uppercase tracking-wide">
              Paket Harga
            </Typography>
            <Tags className="size-4 text-primary-text" aria-hidden="true" />
          </Flex>
          <Flex align="baseline" gap="sm" className="mt-2">
            <Typography variant="h2" className="tabular-nums">
              {totalPlans}
            </Typography>
            <Badge variant="secondary">{publishedPlans} Aktif</Badge>
          </Flex>
          <Typography variant="caption" className="mt-1 block">
            Skema langganan sekolah &amp; yayasan
          </Typography>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5">
          <Flex align="center" justify="between" gap="sm">
            <Typography variant="caption" className="font-semibold uppercase tracking-wide">
              Inbox Inquiry
            </Typography>
            <Inbox className="size-4 text-primary-text" aria-hidden="true" />
          </Flex>
          <Flex align="baseline" gap="sm" className="mt-2">
            <Typography variant="h2" className="tabular-nums">
              {totalInquiries}
            </Typography>
            <Badge variant={newInquiries > 0 ? "warning" : "outline"}>{newInquiries} Baru</Badge>
          </Flex>
          <Typography variant="caption" className="mt-1 block">
            Permintaan demo &amp; penawaran sekolah
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  );
}

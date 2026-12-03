"use client";

import { Boxes, Briefcase, Inbox, Tags } from "lucide-react";
import { Grid } from "@/components/ui/grid";
import { CardSkeleton } from "@/components/ui/skeleton";
import type { AdminCatalogSummary } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import type { InquiryInboxSummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import { CmsHeroCard } from "@/sections/cms/atoms/CmsHeroCard";

export interface CmsHeroViewProps {
  readonly catalogSummary: AdminCatalogSummary | null;
  readonly inquirySummary: InquiryInboxSummary | null;
  readonly isLoadingData: boolean;
}

export function CmsHeroView({ catalogSummary, inquirySummary, isLoadingData }: CmsHeroViewProps) {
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
      <CmsHeroCard
        label="Modul Produk"
        value={totalProducts}
        caption="Pilar ekosistem aplikasi Aksaventra"
        icon={Boxes}
      />
      <CmsHeroCard
        label="Jasa Sekolah"
        value={totalServices}
        caption="Kontrol visibilitas instan ke publik"
        icon={Briefcase}
        badges={[
          { label: `${publishedServices} Tayang`, variant: "success" },
          ...(draftServices > 0
            ? [{ label: `${draftServices} Draft`, variant: "warning" as const }]
            : []),
        ]}
      />
      <CmsHeroCard
        label="Paket Harga"
        value={totalPlans}
        caption="Skema langganan sekolah & yayasan"
        icon={Tags}
        badges={[{ label: `${publishedPlans} Aktif`, variant: "secondary" }]}
      />
      <CmsHeroCard
        label="Inbox Inquiry"
        value={totalInquiries}
        caption="Permintaan demo & kerja sama sekolah"
        icon={Inbox}
        badges={[
          {
            label: `${newInquiries} Baru`,
            variant: newInquiries > 0 ? "warning" : "outline",
          },
        ]}
      />
    </Grid>
  );
}

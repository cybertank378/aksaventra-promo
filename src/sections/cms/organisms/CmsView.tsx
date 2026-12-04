"use client";

import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import type { AdminCatalogSummary } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import type { InquiryInboxSummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import { CmsQuickModuleCard } from "@/sections/cms/atoms/CmsHeroCard";
import { CmsHeroView } from "@/sections/cms/molecules/CmsHeroView";
import type { AdminSectionKey } from "@/sections/cms/molecules/CmsNavigationChrome";

export interface CmsViewProps {
  readonly catalogSummary: AdminCatalogSummary | null;
  readonly inquirySummary: InquiryInboxSummary | null;
  readonly isLoadingData: boolean;
  readonly onSelectSection: (section: AdminSectionKey) => void;
}

export function CmsView({
  catalogSummary,
  inquirySummary,
  isLoadingData,
  onSelectSection,
}: CmsViewProps) {
  const quickModules: readonly {
    readonly key: AdminSectionKey;
    readonly title: string;
    readonly description: string;
    readonly badgeText: string;
    readonly badgeVariant: "secondary" | "success" | "warning" | "outline";
  }[] = [
    {
      key: "contents",
      title: "Konten Halaman & Rich Text",
      description:
        "Ubah headline, narasi rich text, tombol CTA, dan footer seluruh halaman publik langsung dari database.",
      badgeText: `${catalogSummary?.totalSiteContents ?? 0} Blok`,
      badgeVariant: "secondary",
    },
    {
      key: "products",
      title: "Aplikasi Aksaventra",
      description:
        "Perbarui ringkasan modul CBT Proctoring, Portable Exam Engine, dan integrasi LMS.",
      badgeText: `${catalogSummary?.totalProducts ?? 0} Modul`,
      badgeVariant: "secondary",
    },
    {
      key: "services",
      title: "Jasa Sekolah",
      description:
        "Tambahkan layanan IT sekolah, atur estimasi biaya, dan kontrol visibilitas DRAFT/PUBLISHED.",
      badgeText: `${catalogSummary?.publishedServices ?? 0} Tayang`,
      badgeVariant: "success",
    },
    {
      key: "pricing",
      title: "Paket Harga & Lisensi",
      description:
        "Kelola 4 paket tahunan Cloud VPS & Mini PC Local Hybrid serta daftar benefit sekolah.",
      badgeText: `${catalogSummary?.totalPricingPlans ?? 0} Paket`,
      badgeVariant: "outline",
    },
    {
      key: "inquiries",
      title: "Inbox Inquiry & Audit Log",
      description:
        "Tindak lanjuti permintaan demo & kerja sama sekolah serta pantau log audit mutasi konten.",
      badgeText: `${inquirySummary?.newCount ?? 0} Baru`,
      badgeVariant: (inquirySummary?.newCount ?? 0) > 0 ? "warning" : "outline",
    },
  ];

  return (
    <Flex direction="col" gap="lg" data-testid="admin-overview-panel">
      <CmsHeroView
        catalogSummary={catalogSummary}
        inquirySummary={inquirySummary}
        isLoadingData={isLoadingData}
      />

      <Grid cols={2} gap="md">
        {quickModules.map((moduleItem) => (
          <CmsQuickModuleCard
            key={moduleItem.key}
            title={moduleItem.title}
            description={moduleItem.description}
            badgeText={moduleItem.badgeText}
            badgeVariant={moduleItem.badgeVariant}
            onOpen={() => onSelectSection(moduleItem.key)}
          />
        ))}
      </Grid>
    </Flex>
  );
}

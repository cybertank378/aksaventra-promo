"use client";

import { Box } from "@/components/ui/box";
import type { CustomerInquirySummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { PortalSectionKey } from "@/sections/portal/molecules/PortalNavigationChrome";
import { PortalTableView } from "@/sections/portal/molecules/PortalTableView";

export interface PortalDetailViewProps {
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: CustomerInquirySummary;
  readonly isLoadingInquiries: boolean;
  readonly onSelectSection: (section: PortalSectionKey) => void;
}

export function PortalDetailView({
  inquiries,
  summary,
  isLoadingInquiries,
  onSelectSection,
}: PortalDetailViewProps) {
  return (
    <Box className="min-w-0" data-testid="portal-history-panel">
      <PortalTableView
        inquiries={inquiries}
        summary={summary}
        isLoading={isLoadingInquiries}
        onOpenDemo={() => onSelectSection("demo")}
        onOpenPartnership={() => onSelectSection("partnership")}
      />
    </Box>
  );
}

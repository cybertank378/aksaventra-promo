"use client";

import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import type { CustomerAccountPublicDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import type { CustomerInquirySummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import {
  PortalRequestTypeBadge,
  PortalStatusBadge,
} from "@/sections/portal/atoms/PortalDetailField";
import { PortalSchoolProfileCard } from "@/sections/portal/molecules/PortalDetailCard";
import { PortalHeroView } from "@/sections/portal/molecules/PortalHeroView";
import type { PortalSectionKey } from "@/sections/portal/molecules/PortalNavigationChrome";

export interface PortalViewProps {
  readonly customer: CustomerAccountPublicDTO;
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: CustomerInquirySummary;
  readonly isLoadingInquiries: boolean;
  readonly onSelectSection: (section: PortalSectionKey) => void;
}

export function PortalView({
  customer,
  inquiries,
  summary,
  isLoadingInquiries,
  onSelectSection,
}: PortalViewProps) {
  return (
    <Flex direction="col" gap="lg" className="min-w-0" data-testid="portal-overview-panel">
      <PortalHeroView
        summary={summary}
        onOpenDemo={() => onSelectSection("demo")}
        onOpenPartnership={() => onSelectSection("partnership")}
      />

      <Grid cols={2} gap="md">
        <PortalSchoolProfileCard customer={customer} />

        <Card className="rounded-2xl border-border bg-card shadow-none">
          <CardHeader>
            <Flex align="center" justify="between" gap="sm">
              <Box>
                <CardTitle className="text-lg">Pengajuan Terbaru</CardTitle>
                <CardDescription>
                  Status diperbarui langsung setiap kali tim admin menindaklanjuti tiket Anda.
                </CardDescription>
              </Box>
              <Button variant="ghost" size="sm" onClick={() => onSelectSection("history")}>
                Lihat Semua
              </Button>
            </Flex>
          </CardHeader>
          <CardContent>
            {isLoadingInquiries && inquiries.length === 0 ? (
              <CardSkeleton className="h-32" />
            ) : inquiries.length === 0 ? (
              <Box className="rounded-xl border border-dashed border-border bg-surface-secondary/50 p-5 text-center">
                <Typography variant="muted">
                  Belum ada pengajuan demo atau kerja sama. Mulai dengan membuka salah satu form di
                  atas.
                </Typography>
              </Box>
            ) : (
              <Flex direction="col" gap="sm">
                {inquiries.slice(0, 3).map((item) => (
                  <Box
                    key={item.id}
                    className="rounded-xl border border-border bg-surface-secondary/40 p-3.5"
                  >
                    <Flex align="center" justify="between" gap="xs" wrap="wrap">
                      <Flex align="center" gap="xs">
                        <Typography variant="code">{item.id}</Typography>
                        <PortalRequestTypeBadge requestType={item.requestType} />
                      </Flex>
                      <PortalStatusBadge status={item.status} />
                    </Flex>
                    <Typography variant="body" className="mt-1.5 font-semibold text-foreground">
                      {item.topic}
                    </Typography>
                    {item.selectedPlanOrService ? (
                      <Typography variant="caption" className="mt-0.5">
                        Paket / Layanan: {item.selectedPlanOrService}
                      </Typography>
                    ) : null}
                  </Box>
                ))}
              </Flex>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Flex>
  );
}

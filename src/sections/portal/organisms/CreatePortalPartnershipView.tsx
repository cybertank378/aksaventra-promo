"use client";

import { CalendarCheck, CheckCircle2 } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { List, ListItem } from "@/components/ui/list";
import { Typography } from "@/components/ui/typography";
import type { CustomerAccountPublicDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import type { CreateCustomerInquiryReceipt } from "@/modules/inquiry/infrastructure/http/InquiryHttpClient";
import type { SubmitCustomerPortalInquiryInput } from "@/modules/inquiry/infrastructure/validators/inquiry.validator";
import {
  type PortalCatalogOptions,
  PortalFormView,
} from "@/sections/portal/molecules/PortalFormView";

const PARTNERSHIP_BENEFITS = [
  "Dokumen penawaran resmi dan draf rincian RAB siap lampir untuk dana BOS atau Yayasan.",
  "Pemetaan jadwal instalasi server, migrasi bank soal, dan pelatihan operator CBT.",
  "Opsi kontrak tahunan berjenjang dengan SLA dukungan teknis saat pekan ujian.",
] as const;

export interface CreatePortalPartnershipViewProps {
  readonly customer: CustomerAccountPublicDTO;
  readonly catalogOptions: PortalCatalogOptions;
  readonly isSubmitting: boolean;
  readonly onSubmitRequest: (
    input: SubmitCustomerPortalInquiryInput,
  ) => Promise<CreateCustomerInquiryReceipt>;
  readonly onViewHistory: () => void;
}

export function CreatePortalPartnershipView(props: CreatePortalPartnershipViewProps) {
  return (
    <Grid cols={3} gap="lg" className="min-w-0 items-start" data-testid="portal-partnership-panel">
      <PortalFormView mode="PARTNERSHIP" {...props} />

      <Card className="min-w-0 rounded-2xl border-border bg-card shadow-none">
        <CardHeader>
          <Flex align="center" gap="sm">
            <Flex
              align="center"
              justify="center"
              className="size-9 rounded-lg bg-secondary text-primary-text"
            >
              <CalendarCheck className="size-4" aria-hidden="true" />
            </Flex>
            <Box>
              <CardTitle className="text-base">Yang Akan Sekolah Terima</CardTitle>
              <CardDescription>SLA respons maksimal 1×24 jam kerja.</CardDescription>
            </Box>
          </Flex>
        </CardHeader>
        <CardContent>
          <List className="space-y-3">
            {PARTNERSHIP_BENEFITS.map((benefit) => (
              <ListItem key={benefit} className="flex items-start gap-2.5 text-sm text-foreground">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-success-text"
                  aria-hidden="true"
                />
                <Typography as="span" variant="caption" className="leading-relaxed text-foreground">
                  {benefit}
                </Typography>
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Grid>
  );
}

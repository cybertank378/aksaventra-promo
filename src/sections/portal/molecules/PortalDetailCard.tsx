"use client";

import { Building2, CalendarClock, CheckCircle2, Layers, Mail, Phone, Users } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";
import type { CustomerAccountPublicDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryStatus } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import {
  formatPortalTimestamp,
  PortalDetailField,
  PortalRequestTypeBadge,
  PortalStatusBadge,
} from "@/sections/portal/atoms/PortalDetailField";

const STATUS_STEPS: readonly { readonly status: InquiryStatus; readonly label: string }[] = [
  { status: "NEW", label: "Baru Masuk" },
  { status: "CONTACTED", label: "Sudah Dihubungi" },
  { status: "DEMO_SCHEDULED", label: "Jadwal Demo / Pembahasan" },
  { status: "CLOSED", label: "Selesai" },
] as const;

function getStepIndex(status: InquiryStatus): number {
  const index = STATUS_STEPS.findIndex((step) => step.status === status);
  return Math.max(index, 0);
}

export interface PortalSchoolProfileCardProps {
  readonly customer: CustomerAccountPublicDTO;
}

export function PortalSchoolProfileCard({ customer }: PortalSchoolProfileCardProps) {
  return (
    <Card className="rounded-2xl border-border bg-card shadow-none">
      <CardHeader>
        <CardTitle className="text-lg">Profil Instansi Terdaftar</CardTitle>
        <CardDescription>
          Data berikut otomatis digunakan sebagai identitas awal pada formulir demo dan kerja sama.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Flex direction="col" gap="sm">
          <Flex align="center" gap="sm">
            <Building2 className="size-4 shrink-0 text-primary-text" aria-hidden="true" />
            <Typography variant="body" className="font-semibold text-foreground">
              {customer.schoolName}
            </Typography>
          </Flex>
          <Flex align="center" gap="sm">
            <Users className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Typography variant="caption" className="text-foreground">
              {customer.contactName} ({customer.studentCount})
            </Typography>
          </Flex>
          <Flex align="center" gap="sm">
            <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Typography variant="caption" className="text-foreground">
              {customer.email}
            </Typography>
          </Flex>
          <Flex align="center" gap="sm">
            <Phone className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <Typography variant="caption" className="text-foreground">
              {customer.phone}
            </Typography>
          </Flex>
        </Flex>
      </CardContent>
    </Card>
  );
}

export interface PortalDetailCardProps {
  readonly inquiry: SchoolInquiry;
}

export function PortalDetailCard({ inquiry }: PortalDetailCardProps) {
  const currentStep = getStepIndex(inquiry.status);

  return (
    <Card
      data-testid={`portal-inquiry-card-${inquiry.id}`}
      className="min-w-0 rounded-2xl border-border bg-card shadow-none"
    >
      <CardHeader>
        <Flex direction="responsive" align="start" justify="between" gap="sm">
          <Flex direction="col" gap="xs" className="min-w-0">
            <Flex align="center" gap="xs" wrap="wrap">
              <Typography variant="code">{inquiry.id}</Typography>
              <PortalRequestTypeBadge requestType={inquiry.requestType} />
              <Typography variant="caption">
                Dikirim: {formatPortalTimestamp(inquiry.createdAt)}
              </Typography>
            </Flex>
            <CardTitle className="text-lg text-foreground">{inquiry.topic}</CardTitle>
            <CardDescription>
              {inquiry.schoolName} ({inquiry.contactName})
            </CardDescription>
          </Flex>

          <PortalStatusBadge
            status={inquiry.status}
            testId={`portal-inquiry-status-${inquiry.id}`}
            className="shrink-0"
          />
        </Flex>
      </CardHeader>

      <CardContent className="space-y-5">
        <Grid cols={3} gap="sm">
          <PortalDetailField
            icon={Layers}
            label="Paket / Layanan"
            value={inquiry.selectedPlanOrService ?? "Konsultasi Umum"}
          />
          <PortalDetailField
            icon={CalendarClock}
            label="Target Jadwal"
            value={inquiry.preferredSchedule ?? "Menyesuaikan koordinasi tim"}
          />
          <PortalDetailField
            icon={Users}
            label="Skala & Pembaruan"
            value={`${inquiry.studentCount} | Update: ${formatPortalTimestamp(inquiry.updatedAt)}`}
          />
        </Grid>

        {inquiry.notes ? (
          <Box className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
            <Typography variant="caption" className="font-semibold text-foreground">
              Catatan Pengajuan
            </Typography>
            <Typography variant="caption" className="mt-1 block leading-relaxed">
              {inquiry.notes}
            </Typography>
          </Box>
        ) : null}

        <Box className="space-y-2">
          <Typography variant="caption" className="font-semibold text-muted-foreground">
            Tahapan Tindak Lanjut Tim Aksaventra
          </Typography>
          <Grid cols={4} gap="xs">
            {STATUS_STEPS.map((step, index) => {
              const isCompleted = index <= currentStep;
              const isCurrent = index === currentStep;
              return (
                <Box
                  key={step.status}
                  className={cn(
                    "rounded-lg border px-3 py-2 transition-colors",
                    isCurrent
                      ? "border-primary bg-secondary text-secondary-foreground"
                      : isCompleted
                        ? "border-success/40 bg-success-subtle text-success-subtle-foreground"
                        : "border-border bg-card text-muted-foreground",
                  )}
                >
                  <Flex align="center" gap="xs">
                    <CheckCircle2
                      className={cn(
                        "size-3.5 shrink-0",
                        isCompleted ? "opacity-100" : "opacity-35",
                      )}
                      aria-hidden="true"
                    />
                    <Typography
                      as="span"
                      variant="caption"
                      className={cn(
                        "truncate text-current",
                        isCurrent ? "font-semibold" : "font-medium",
                      )}
                    >
                      {step.label}
                    </Typography>
                  </Flex>
                </Box>
              );
            })}
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
}

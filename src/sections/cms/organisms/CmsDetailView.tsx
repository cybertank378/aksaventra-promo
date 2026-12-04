"use client";

import { BellRing, CalendarClock, Layers, Mail, MessageCircle, Phone, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { Select, SelectOption } from "@/components/ui/select";
import { TableRowSkeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Typography } from "@/components/ui/typography";
import type { CatalogAuditEvent } from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import type {
  AdminNotificationChannelStatusDTO,
  InquiryInboxSummary,
} from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import {
  ALLOWED_INQUIRY_TRANSITIONS,
  INQUIRY_REQUEST_TYPE_LABELS,
  INQUIRY_REQUEST_TYPES,
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUSES,
  type InquiryRequestType,
  type InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";
import {
  CmsDetailField,
  CmsRequestTypeBadge,
  formatCmsTimestamp,
} from "@/sections/cms/atoms/CmsDetailField";
import { CmsTableView } from "@/sections/cms/molecules/CmsTableView";

function buildSchoolWhatsAppFollowUpHref(inquiry: SchoolInquiry): string | null {
  const digits = inquiry.phone.replace(/[^0-9]/g, "");
  if (digits.length < 9) {
    return null;
  }
  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const greeting = [
    `Halo ${inquiry.contactName} dari ${inquiry.schoolName},`,
    `kami dari tim konsultan Aksaventra menindaklanjuti permintaan (${inquiry.id}) terkait "${inquiry.topic}".`,
    "Apakah waktu yang Bapak/Ibu pilih masih sesuai untuk sesi pembahasan/demo?",
  ].join(" ");
  return `https://wa.me/${normalized}?text=${encodeURIComponent(greeting)}`;
}

export interface CmsDetailViewProps {
  readonly inquiries: readonly SchoolInquiry[];
  readonly inquirySummary: InquiryInboxSummary | null;
  readonly notificationStatus: AdminNotificationChannelStatusDTO | null;
  readonly auditLogs: readonly CatalogAuditEvent[];
  readonly isLoadingData: boolean;
  readonly isMutating: boolean;
  readonly onUpdateInquiryStatus: (id: string, status: InquiryStatus) => Promise<boolean>;
}

export function CmsDetailView({
  inquiries,
  inquirySummary,
  notificationStatus,
  auditLogs,
  isLoadingData,
  isMutating,
  onUpdateInquiryStatus,
}: CmsDetailViewProps) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | InquiryStatus>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | InquiryRequestType>("ALL");

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
      const matchesType = typeFilter === "ALL" || item.requestType === typeFilter;
      return matchesStatus && matchesType;
    });
  }, [inquiries, statusFilter, typeFilter]);

  return (
    <Box className="min-w-0 space-y-6" data-testid="cms-inquiries-panel">
      <Card>
        <CardHeader>
          <Flex direction="col" gap="md">
            <Flex direction="responsive" align="start" justify="between" gap="md">
              <Box className="space-y-1">
                <CardTitle>Inbox Permintaan Demo &amp; Kerja Sama Sekolah</CardTitle>
                <CardDescription>
                  Pantau seluruh pengajuan dari halaman /konsultasi maupun Portal Pelanggan, kirim
                  follow-up WhatsApp 1 klik, dan perbarui tahap tindak lanjut secara real-time.
                </CardDescription>
              </Box>
              <Flex direction="responsive" align="center" gap="xs" className="w-full sm:w-auto">
                <Box className="w-full sm:w-52">
                  <Select
                    aria-label="Filter jenis pengajuan sekolah"
                    value={typeFilter}
                    data-testid="cms-inquiry-type-filter"
                    onChange={(event) =>
                      setTypeFilter(event.target.value as "ALL" | InquiryRequestType)
                    }
                  >
                    <SelectOption value="ALL">Semua Jenis Pengajuan</SelectOption>
                    {INQUIRY_REQUEST_TYPES.map((requestType) => (
                      <SelectOption key={requestType} value={requestType}>
                        {INQUIRY_REQUEST_TYPE_LABELS[requestType]}
                      </SelectOption>
                    ))}
                  </Select>
                </Box>
                <Box className="w-full sm:w-56">
                  <Select
                    aria-label="Filter status inquiry sekolah"
                    value={statusFilter}
                    data-testid="cms-inquiry-status-filter"
                    onChange={(event) =>
                      setStatusFilter(event.target.value as "ALL" | InquiryStatus)
                    }
                  >
                    <SelectOption value="ALL">
                      Semua Status ({inquirySummary?.total ?? inquiries.length})
                    </SelectOption>
                    {INQUIRY_STATUSES.map((status) => (
                      <SelectOption key={status} value={status}>
                        {INQUIRY_STATUS_LABELS[status]}
                      </SelectOption>
                    ))}
                  </Select>
                </Box>
              </Flex>
            </Flex>

            <Box
              data-testid="cms-whatsapp-status-banner"
              className="rounded-xl border border-border bg-surface-secondary px-4 py-3"
            >
              <Flex direction="responsive" align="center" justify="between" gap="sm">
                <Flex align="center" gap="sm" className="min-w-0">
                  <Flex
                    align="center"
                    justify="center"
                    className="size-8 shrink-0 rounded-lg bg-secondary text-primary-text"
                  >
                    <BellRing className="size-4" aria-hidden="true" />
                  </Flex>
                  <Flex direction="col" className="min-w-0">
                    <Typography variant="caption" className="font-semibold text-foreground">
                      Notifikasi Resmi WhatsApp Business Platform (2 Nomor Tim Admin)
                    </Typography>
                    {notificationStatus?.configured ? (
                      <Typography variant="caption" className="text-muted-foreground">
                        Terhubung langsung ke Meta Cloud API (tanpa pihak ketiga) menuju{" "}
                        {notificationStatus.maskedRecipients.join(" & ")} setiap permintaan baru
                        masuk.
                      </Typography>
                    ) : (
                      <Typography variant="caption" className="text-muted-foreground">
                        Atur WHATSAPP_BUSINESS_PHONE_NUMBER_ID, WHATSAPP_BUSINESS_ACCESS_TOKEN,
                        WHATSAPP_NOTIFY_NUMBER_1, dan WHATSAPP_NOTIFY_NUMBER_2 di .env untuk kirim
                        otomatis langsung via WhatsApp Business Resmi.
                      </Typography>
                    )}
                  </Flex>
                </Flex>
                <Badge variant={notificationStatus?.configured ? "success" : "secondary"}>
                  {notificationStatus?.configured
                    ? `Aktif (${notificationStatus.recipientCount} Nomor)`
                    : "Mode Siaga (.env)"}
                </Badge>
              </Flex>
            </Box>
          </Flex>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sekolah &amp; Narahubung</TableHead>
                <TableHead>Kontak &amp; Skala</TableHead>
                <TableHead>Topik &amp; Catatan</TableHead>
                <TableHead>Status &amp; Follow Up</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingData && inquiries.length === 0 ? (
                <>
                  <TableRowSkeleton columns={4} />
                  <TableRowSkeleton columns={4} />
                </>
              ) : filteredInquiries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center">
                    <Typography variant="muted">
                      Belum ada permintaan sekolah pada filter status yang dipilih.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredInquiries.map((inquiry) => {
                  const waHref = buildSchoolWhatsAppFollowUpHref(inquiry);
                  return (
                    <TableRow key={inquiry.id} data-testid={`cms-inquiry-row-${inquiry.id}`}>
                      <TableCell className="max-w-xs">
                        <Flex direction="col" gap="xs">
                          <Flex align="center" gap="xs" wrap="wrap">
                            <Typography variant="code" className="w-fit">
                              {inquiry.id}
                            </Typography>
                            <CmsRequestTypeBadge requestType={inquiry.requestType} />
                          </Flex>
                          <Typography variant="body" className="font-semibold text-foreground">
                            {inquiry.schoolName}
                          </Typography>
                          <Typography variant="caption">{inquiry.contactName}</Typography>
                          <Typography variant="caption">
                            Masuk: {formatCmsTimestamp(inquiry.createdAt)}
                          </Typography>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Flex direction="col" gap="xs">
                          <Flex align="center" gap="xs">
                            <Mail className="size-3.5 text-muted-foreground" aria-hidden="true" />
                            <Typography variant="caption" className="text-foreground">
                              {inquiry.email}
                            </Typography>
                          </Flex>
                          <Flex align="center" gap="xs">
                            <Phone className="size-3.5 text-muted-foreground" aria-hidden="true" />
                            <Typography variant="caption" className="text-foreground">
                              {inquiry.phone}
                            </Typography>
                          </Flex>
                          <Flex align="center" gap="xs">
                            <Users className="size-3.5 text-muted-foreground" aria-hidden="true" />
                            <Typography variant="caption">{inquiry.studentCount}</Typography>
                          </Flex>
                        </Flex>
                      </TableCell>
                      <TableCell className="max-w-sm">
                        <Flex direction="col" gap="xs">
                          <Typography variant="body" className="font-medium text-foreground">
                            {inquiry.topic}
                          </Typography>
                          {inquiry.selectedPlanOrService ? (
                            <Flex align="center" gap="xs">
                              <Layers
                                className="size-3.5 shrink-0 text-primary-text"
                                aria-hidden="true"
                              />
                              <Typography variant="caption" className="font-medium text-foreground">
                                {inquiry.selectedPlanOrService}
                              </Typography>
                            </Flex>
                          ) : null}
                          {inquiry.preferredSchedule ? (
                            <Flex align="center" gap="xs">
                              <CalendarClock
                                className="size-3.5 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                              <Typography variant="caption">{inquiry.preferredSchedule}</Typography>
                            </Flex>
                          ) : null}
                          {inquiry.notes ? (
                            <Typography variant="caption" className="line-clamp-3">
                              {inquiry.notes}
                            </Typography>
                          ) : (
                            <Typography variant="caption">Tidak ada catatan tambahan.</Typography>
                          )}
                        </Flex>
                      </TableCell>
                      <TableCell className="min-w-52">
                        <Flex direction="col" gap="xs">
                          <CmsDetailField status={inquiry.status} className="w-fit" />
                          <Select
                            aria-label={`Ubah status inquiry ${inquiry.schoolName}`}
                            value={inquiry.status}
                            disabled={isMutating || inquiry.status === "CLOSED"}
                            helperText={
                              inquiry.status === "CLOSED"
                                ? "Status final: inquiry sudah selesai."
                                : undefined
                            }
                            data-testid={`cms-inquiry-status-select-${inquiry.id}`}
                            onChange={(event) => {
                              void onUpdateInquiryStatus(
                                inquiry.id,
                                event.target.value as InquiryStatus,
                              );
                            }}
                          >
                            {ALLOWED_INQUIRY_TRANSITIONS[inquiry.status].map((status) => (
                              <SelectOption key={status} value={status}>
                                {INQUIRY_STATUS_LABELS[status]}
                              </SelectOption>
                            ))}
                          </Select>
                          {waHref ? (
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                              data-testid={`cms-inquiry-wa-followup-${inquiry.id}`}
                              className="w-full"
                            >
                              <AppLink
                                href={waHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-foreground no-underline hover:text-foreground"
                              >
                                <MessageCircle
                                  className="size-3.5 text-success"
                                  aria-hidden="true"
                                />
                                Follow Up WhatsApp
                              </AppLink>
                            </Button>
                          ) : null}
                        </Flex>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CmsTableView auditLogs={auditLogs} />
    </Box>
  );
}

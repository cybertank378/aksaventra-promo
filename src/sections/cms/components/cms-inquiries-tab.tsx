"use client";

import { History, Mail, Phone, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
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
import {
  ALLOWED_INQUIRY_TRANSITIONS,
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUSES,
  type InquiryStatus,
} from "@/modules/inquiry/domain/inquiry-status";
import { useCmsContext } from "@/sections/cms/context/cms-context";

function getInquiryStatusBadgeVariant(
  status: InquiryStatus,
): "default" | "warning" | "success" | "outline" {
  switch (status) {
    case "NEW":
      return "default";
    case "CONTACTED":
      return "warning";
    case "DEMO_SCHEDULED":
      return "success";
    case "CLOSED":
      return "outline";
  }
}

function formatTimestamp(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function CmsInquiriesTab() {
  const { inquiries, inquirySummary, auditLogs, isLoadingData, isMutating, updateInquiryStatus } =
    useCmsContext();

  const [statusFilter, setStatusFilter] = useState<"ALL" | InquiryStatus>("ALL");

  const filteredInquiries = useMemo(() => {
    if (statusFilter === "ALL") {
      return inquiries;
    }
    return inquiries.filter((item) => item.status === statusFilter);
  }, [inquiries, statusFilter]);

  return (
    <Box className="min-w-0 space-y-6" data-testid="cms-inquiries-panel">
      <Card>
        <CardHeader>
          <Flex direction="responsive" align="start" justify="between" gap="md">
            <Box className="space-y-1">
              <CardTitle>Inbox Permintaan Demo &amp; Konsultasi Sekolah</CardTitle>
              <CardDescription>
                Pantau seluruh inquiry yang masuk dari formulir publik landing page dan perbarui
                tahap tindak lanjut tim sekolah.
              </CardDescription>
            </Box>
            <Box className="w-full sm:w-64">
              <Select
                aria-label="Filter status inquiry sekolah"
                value={statusFilter}
                data-testid="cms-inquiry-status-filter"
                onChange={(event) => setStatusFilter(event.target.value as "ALL" | InquiryStatus)}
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
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sekolah &amp; Narahubung</TableHead>
                <TableHead>Kontak &amp; Skala</TableHead>
                <TableHead>Topik &amp; Catatan</TableHead>
                <TableHead>Status Tindak Lanjut</TableHead>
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
                filteredInquiries.map((inquiry) => (
                  <TableRow key={inquiry.id} data-testid={`cms-inquiry-row-${inquiry.id}`}>
                    <TableCell className="max-w-xs">
                      <Flex direction="col" gap="xs">
                        <Typography variant="code" className="w-fit">
                          {inquiry.id}
                        </Typography>
                        <Typography variant="body" className="font-semibold text-foreground">
                          {inquiry.schoolName}
                        </Typography>
                        <Typography variant="caption">{inquiry.contactName}</Typography>
                        <Typography variant="caption">
                          Masuk: {formatTimestamp(inquiry.createdAt)}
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
                        {inquiry.notes ? (
                          <Typography variant="caption" className="line-clamp-3">
                            {inquiry.notes}
                          </Typography>
                        ) : (
                          <Typography variant="caption">Tidak ada catatan tambahan.</Typography>
                        )}
                      </Flex>
                    </TableCell>
                    <TableCell className="min-w-48">
                      <Flex direction="col" gap="xs">
                        <Badge
                          variant={getInquiryStatusBadgeVariant(inquiry.status)}
                          className="w-fit"
                        >
                          {INQUIRY_STATUS_LABELS[inquiry.status]}
                        </Badge>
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
                            void updateInquiryStatus(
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
                      </Flex>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex align="center" gap="sm">
            <History className="size-5 text-primary-text" aria-hidden="true" />
            <Box>
              <CardTitle>Log Audit Mutasi CMS (ISO/IEC 27001 Annex A.8.15)</CardTitle>
              <CardDescription>
                Jejak aktivitas perubahan konten terbaru tanpa menyimpan kredensial atau data
                sensitif PII.
              </CardDescription>
            </Box>
          </Flex>
        </CardHeader>
        <CardContent>
          <Table data-testid="cms-audit-log-table">
            <TableHeader>
              <TableRow>
                <TableHead>Waktu</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Entitas</TableHead>
                <TableHead>Transisi Status</TableHead>
                <TableHead>Peran Aktor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center">
                    <Typography variant="muted">
                      Belum ada riwayat mutasi katalog pada sesi penyimpanan saat ini.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                auditLogs.slice(0, 15).map((entry) => (
                  <TableRow key={`${entry.timestamp}-${entry.resourceId}-${entry.action}`}>
                    <TableCell>
                      <Typography variant="caption" className="tabular-nums">
                        {formatTimestamp(entry.timestamp)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          entry.action === "DELETE"
                            ? "destructive"
                            : entry.action === "CREATE"
                              ? "success"
                              : "secondary"
                        }
                      >
                        {entry.action}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Flex align="center" gap="xs">
                        <Badge variant="outline">{entry.resourceKind}</Badge>
                        <Typography variant="code">{entry.resourceId}</Typography>
                      </Flex>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">
                        {entry.previousStatus && entry.nextStatus
                          ? `${entry.previousStatus} → ${entry.nextStatus}`
                          : (entry.nextStatus ?? entry.previousStatus ?? "-")}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" className="font-medium">
                        {entry.actorRole}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Box>
  );
}

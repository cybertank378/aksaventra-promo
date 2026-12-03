"use client";

import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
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
import { CmsAuditActionBadge, formatCmsTimestamp } from "@/sections/cms/atoms/CmsDetailField";

export interface CmsTableViewProps {
  readonly auditLogs: readonly CatalogAuditEvent[];
}

export function CmsTableView({ auditLogs }: CmsTableViewProps) {
  return (
    <Card>
      <CardHeader>
        <Flex align="center" gap="sm">
          <History className="size-5 text-primary-text" aria-hidden="true" />
          <Box>
            <CardTitle>Log Audit Mutasi CMS (ISO/IEC 27001 Annex A.8.15)</CardTitle>
            <CardDescription>
              Jejak aktivitas perubahan konten terbaru tanpa menyimpan kredensial atau data sensitif
              PII.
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
                      {formatCmsTimestamp(entry.timestamp)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <CmsAuditActionBadge action={entry.action} />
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
  );
}

"use client";

import { Cloud, HardDrive } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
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

export interface ArchitectureComparisonRow {
  readonly aspect: string;
  readonly cloud: string;
  readonly hybrid: string;
}

export interface PromotionTableViewProps {
  readonly rows: readonly ArchitectureComparisonRow[];
}

export function PromotionTableView({ rows }: PromotionTableViewProps) {
  if (rows.length === 0) {
    return null;
  }

  return (
    <Box
      data-testid="pricing-architecture-matrix"
      className="border-b border-border bg-background py-14 sm:py-20"
    >
      <Container size="xl">
        <Flex direction="col" gap="lg">
          <Flex direction="col" gap="xs" className="max-w-2xl">
            <Typography variant="caption" tone="primary" className="font-semibold">
              Panduan Memilih Infrastruktur
            </Typography>
            <Typography variant="h2" className="tracking-tight text-foreground">
              Cloud VPS Terisolasi vs Mini PC Local Hybrid
            </Typography>
            <Typography variant="muted" className="text-muted-foreground">
              Bandingkan perbedaan operasional utama kedua skema agar sesuai kondisi jaringan
              internet dan perencanaan anggaran sekolah.
            </Typography>
          </Flex>

          <Card className="overflow-hidden rounded-2xl border-border bg-card shadow-none">
            <CardContent className="p-0">
              <Table containerClassName="rounded-none border-0">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-56">Aspek Operasional</TableHead>
                    <TableHead>
                      <Flex align="center" gap="xs">
                        <Cloud className="size-4 text-primary-text" aria-hidden="true" />
                        Cloud VPS Terisolasi
                      </Flex>
                    </TableHead>
                    <TableHead>
                      <Flex align="center" gap="xs">
                        <HardDrive className="size-4 text-success" aria-hidden="true" />
                        Mini PC Local Hybrid
                      </Flex>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.aspect}>
                      <TableCell className="font-semibold text-foreground">{row.aspect}</TableCell>
                      <TableCell className="text-muted-foreground">{row.cloud}</TableCell>
                      <TableCell className="font-medium text-foreground">{row.hybrid}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Flex>
      </Container>
    </Box>
  );
}

"use client";

import {
  CheckCircle2,
  Cpu,
  GraduationCap,
  Layers,
  RefreshCw,
  Server,
  ShieldCheck,
} from "lucide-react";
import type * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { List, ListItem } from "@/components/ui/list";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import type { ProductIconKey } from "@/modules/catalog/domain/product-overview";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

const ICON_BY_KEY: Record<ProductIconKey, React.ComponentType<{ className?: string }>> = {
  "shield-check": ShieldCheck,
  server: Server,
  "refresh-cw": RefreshCw,
  cpu: Cpu,
  layers: Layers,
  "graduation-cap": GraduationCap,
};

export function ProductOverviewSection() {
  const { catalog, isLoading } = usePromotionContext();
  const products = catalog?.products ?? [];

  return (
    <Box
      as="section"
      id="produk"
      data-testid="product-overview-section"
      className="border-b border-border bg-card py-16 sm:py-20"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="xs" className="max-w-2xl">
            <Badge variant="secondary" className="w-fit">
              Arsitektur Produk Aksaventra
            </Badge>
            <Typography variant="h2">Tiga Pilar Ekosistem Aplikasi Sekolah</Typography>
            <Typography variant="muted">
              Dirancang khusus untuk ketangguhan ujian serentak, operasional offline-first di lab
              komputer sekolah, serta sinkronisasi nilai otomatis ke LMS.
            </Typography>
          </Flex>

          {isLoading ? (
            <Grid cols={3} gap="md">
              <CardSkeleton className="min-h-80" />
              <CardSkeleton className="min-h-80" />
              <CardSkeleton className="min-h-80" />
            </Grid>
          ) : products.length === 0 ? (
            <Alert variant="info">
              <AlertTitle>Informasi Aplikasi Sedang Disiapkan</AlertTitle>
              <AlertDescription>
                Belum ada modul aplikasi Aksaventra berstatus PUBLISHED pada katalog saat ini.
              </AlertDescription>
            </Alert>
          ) : (
            <Grid cols={3} gap="md">
              {products.map((product) => {
                const Icon = ICON_BY_KEY[product.iconKey];
                return (
                  <Card
                    key={product.id}
                    data-testid="product-overview-card"
                    className="flex h-full flex-col justify-between hover:border-indigo-300"
                  >
                    <CardHeader>
                      <Flex align="center" justify="between" gap="sm">
                        <Flex
                          align="center"
                          justify="center"
                          className="size-11 rounded-xl bg-secondary text-primary"
                        >
                          <Icon className="size-5" aria-hidden="true" />
                        </Flex>
                        <Badge variant="outline">Aktif</Badge>
                      </Flex>
                      <CardTitle className="pt-3">{product.title}</CardTitle>
                      <Typography variant="caption" tone="primary" className="font-semibold">
                        {product.tagline}
                      </Typography>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-5">
                      <CardDescription>{product.summary}</CardDescription>
                      <List className="space-y-2 border-t border-border pt-4">
                        {product.highlights.map((highlight) => (
                          <ListItem key={highlight}>
                            <Flex align="start" gap="sm">
                              <CheckCircle2
                                className="mt-0.5 size-4 shrink-0 text-success"
                                aria-hidden="true"
                              />
                              <Typography as="span" variant="caption" tone="default">
                                {highlight}
                              </Typography>
                            </Flex>
                          </ListItem>
                        ))}
                      </List>
                    </CardContent>
                  </Card>
                );
              })}
            </Grid>
          )}
        </Flex>
      </Container>
    </Box>
  );
}

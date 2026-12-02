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
import { Separator } from "@/components/ui/separator";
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
      className="border-b border-slate-200 bg-surface-secondary py-16 sm:py-20 lg:py-24"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="xs" className="max-w-2xl">
            <Typography variant="caption" tone="primary" className="font-semibold">
              Arsitektur Produk Aksaventra
            </Typography>
            <Typography variant="h2" className="tracking-tight text-slate-900">
              Tiga Pilar Ekosistem Aplikasi Sekolah
            </Typography>
            <Typography variant="muted" className="text-slate-600">
              Dirancang khusus untuk ketangguhan ujian serentak, operasional offline-first di lab
              komputer sekolah, serta sinkronisasi nilai otomatis ke LMS.
            </Typography>
          </Flex>

          {isLoading ? (
            <Grid className="grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
              <CardSkeleton className="min-h-64 md:col-span-2 lg:col-span-12" />
              <CardSkeleton className="min-h-72 lg:col-span-6" />
              <CardSkeleton className="min-h-72 lg:col-span-6" />
            </Grid>
          ) : products.length === 0 ? (
            <Alert variant="info">
              <AlertTitle>Informasi Aplikasi Sedang Disiapkan</AlertTitle>
              <AlertDescription>
                Belum ada modul aplikasi Aksaventra berstatus PUBLISHED pada katalog saat ini.
              </AlertDescription>
            </Alert>
          ) : (
            <Grid className="grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
              {products.map((product, index) => {
                const Icon = ICON_BY_KEY[product.iconKey];
                const isFeatured = index === 0;

                if (isFeatured) {
                  return (
                    <Card
                      key={product.id}
                      data-testid="product-overview-card"
                      className="rounded-2xl border-slate-200 bg-white shadow-xs transition-all duration-150 hover:border-indigo-300 md:col-span-2 lg:col-span-12"
                    >
                      <Box className="p-6 sm:p-8">
                        <Grid className="grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
                          <Flex direction="col" gap="md" className="lg:col-span-7">
                            <Flex align="center" gap="sm" wrap="wrap">
                              <Flex
                                align="center"
                                justify="center"
                                className="size-12 rounded-xl bg-indigo-50 text-indigo-600"
                              >
                                <Icon className="size-6" aria-hidden="true" />
                              </Flex>
                              <Badge variant="secondary">Modul Utama</Badge>
                              <Badge variant="success">Aktif</Badge>
                            </Flex>

                            <Flex direction="col" gap="xs">
                              <CardTitle className="text-xl tracking-tight text-slate-900 sm:text-2xl">
                                {product.title}
                              </CardTitle>
                              <Typography
                                variant="caption"
                                tone="primary"
                                className="font-semibold"
                              >
                                {product.tagline}
                              </Typography>
                            </Flex>

                            <CardDescription className="max-w-2xl text-slate-600">
                              {product.summary}
                            </CardDescription>
                          </Flex>

                          <Box className="rounded-xl border border-slate-200/90 bg-slate-50 p-5 lg:col-span-5">
                            <Typography
                              variant="caption"
                              className="mb-3 block font-semibold text-slate-900"
                            >
                              Keunggulan Operasional
                            </Typography>
                            <List className="space-y-2.5">
                              {product.highlights.map((highlight) => (
                                <ListItem key={highlight}>
                                  <Flex align="start" gap="sm">
                                    <CheckCircle2
                                      className="mt-0.5 size-4 shrink-0 text-success"
                                      aria-hidden="true"
                                    />
                                    <Typography
                                      as="span"
                                      variant="caption"
                                      className="text-slate-700"
                                    >
                                      {highlight}
                                    </Typography>
                                  </Flex>
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        </Grid>
                      </Box>
                    </Card>
                  );
                }

                return (
                  <Card
                    key={product.id}
                    data-testid="product-overview-card"
                    className="flex h-full flex-col justify-between rounded-2xl border-slate-200 bg-white shadow-none transition-all duration-150 hover:border-indigo-300 hover:shadow-xs lg:col-span-6"
                  >
                    <CardHeader className="p-6 pb-4 sm:p-7 sm:pb-4">
                      <Flex align="center" justify="between" gap="sm">
                        <Flex
                          align="center"
                          justify="center"
                          className="size-11 rounded-xl bg-indigo-50 text-indigo-600"
                        >
                          <Icon className="size-5" aria-hidden="true" />
                        </Flex>
                        <Badge
                          variant="outline"
                          className="border-slate-200 bg-slate-50 text-slate-700"
                        >
                          Aktif
                        </Badge>
                      </Flex>
                      <CardTitle className="pt-4 text-xl tracking-tight text-slate-900">
                        {product.title}
                      </CardTitle>
                      <Typography variant="caption" tone="primary" className="font-semibold">
                        {product.tagline}
                      </Typography>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-5 px-6 pb-6 pt-0 sm:px-7 sm:pb-7">
                      <CardDescription className="text-slate-600">
                        {product.summary}
                      </CardDescription>
                      <Box>
                        <Separator className="mb-4 bg-slate-200" />
                        <List className="space-y-2.5">
                          {product.highlights.map((highlight) => (
                            <ListItem key={highlight}>
                              <Flex align="start" gap="sm">
                                <CheckCircle2
                                  className="mt-0.5 size-4 shrink-0 text-success"
                                  aria-hidden="true"
                                />
                                <Typography as="span" variant="caption" className="text-slate-700">
                                  {highlight}
                                </Typography>
                              </Flex>
                            </ListItem>
                          ))}
                        </List>
                      </Box>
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

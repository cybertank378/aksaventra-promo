"use client";

import { Award, CheckCircle2, Users } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { List, ListItem } from "@/components/ui/list";
import { Separator } from "@/components/ui/separator";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { BILLING_CYCLE_LABELS } from "@/modules/catalog/domain/pricing-plan";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

export function PricingComparisonSection() {
  const { catalog, isLoading, openInquiryModal } = usePromotionContext();
  const pricingPlans = catalog?.pricingPlans ?? [];

  return (
    <Box
      as="section"
      id="harga"
      data-testid="pricing-comparison-section"
      className="border-b border-slate-200 bg-surface-secondary py-16 sm:py-20 lg:py-24"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="xs" className="max-w-2xl">
            <Typography variant="caption" tone="primary" className="font-semibold">
              Transparansi Biaya &amp; Lisensi
            </Typography>
            <Typography variant="h2" className="tracking-tight text-slate-900">
              Paket Harga &amp; Lisensi Sekolah Aksaventra
            </Typography>
            <Typography variant="muted" className="text-slate-600">
              Skema biaya transparan per tahun ajaran yang sesuai perencanaan Dana BOS maupun Dana
              Komite Sekolah, tersedia pilihan Cloud VPS terisolasi maupun Mini PC Local Hybrid
              (Pinjam Pakai atau Beli Putus Hak Milik Sekolah).
            </Typography>
          </Flex>

          {isLoading ? (
            <Grid cols={3} gap="lg">
              <CardSkeleton className="min-h-96" />
              <CardSkeleton className="min-h-96" />
              <CardSkeleton className="min-h-96" />
            </Grid>
          ) : pricingPlans.length === 0 ? (
            <Alert variant="info">
              <AlertTitle>Paket Harga Belum Tersedia</AlertTitle>
              <AlertDescription>
                Hubungi tim konsultan kami untuk mendapatkan penawaran lisensi khusus sekolah Anda.
              </AlertDescription>
            </Alert>
          ) : (
            <Grid cols={3} gap="lg">
              {pricingPlans.map((plan) => (
                <Card
                  key={plan.id}
                  data-testid="pricing-card"
                  className={
                    plan.isPopular
                      ? "relative flex h-full flex-col justify-between rounded-2xl border-indigo-600 bg-white shadow-lg ring-2 ring-indigo-600"
                      : "flex h-full flex-col justify-between rounded-2xl border-slate-200 bg-white shadow-none transition-colors duration-150 hover:border-slate-300"
                  }
                >
                  <CardHeader className="p-6 pb-5 sm:p-7 sm:pb-5">
                    <Flex align="center" justify="between" gap="sm" wrap="wrap">
                      <Flex align="center" gap="xs" className="text-slate-600">
                        <Users className="size-4" aria-hidden="true" />
                        <Typography
                          as="span"
                          variant="caption"
                          className="font-semibold text-slate-600"
                        >
                          {plan.schoolTarget}
                        </Typography>
                      </Flex>
                      {plan.isPopular ? (
                        <Badge variant="default">
                          <Award className="size-3" aria-hidden="true" />
                          Paling Populer
                        </Badge>
                      ) : null}
                    </Flex>

                    <CardTitle className="pt-3 text-xl tracking-tight text-slate-900">
                      {plan.name}
                    </CardTitle>
                    <CardDescription className="text-slate-600">{plan.description}</CardDescription>

                    <Flex align="baseline" gap="xs" wrap="wrap" className="pt-5">
                      <Typography
                        as="span"
                        variant="h2"
                        className={
                          plan.isPopular
                            ? "tracking-tight text-indigo-600"
                            : "tracking-tight text-slate-900"
                        }
                      >
                        {plan.price.format()}
                      </Typography>
                      {!plan.price.isFree() ? (
                        <Typography as="span" variant="caption" className="text-slate-600">
                          {BILLING_CYCLE_LABELS[plan.billingCycle]}
                        </Typography>
                      ) : null}
                    </Flex>
                  </CardHeader>

                  <CardContent className="flex-1 px-6 pb-6 pt-0 sm:px-7">
                    <Separator className="mb-5 bg-slate-200" />
                    <Typography
                      variant="caption"
                      className="mb-3 block font-semibold text-slate-900"
                    >
                      Benefit &amp; Cakupan Layanan ({plan.features.length} Poin)
                    </Typography>
                    <List className="space-y-2.5">
                      {plan.features.map((feature) => (
                        <ListItem key={feature}>
                          <Flex align="start" gap="sm">
                            <CheckCircle2
                              className="mt-0.5 size-4 shrink-0 text-success"
                              aria-hidden="true"
                            />
                            <Typography as="span" variant="caption" className="text-slate-700">
                              {feature}
                            </Typography>
                          </Flex>
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>

                  <CardFooter className="p-6 pt-0 sm:p-7 sm:pt-0">
                    <Button
                      size="lg"
                      className="w-full"
                      variant={plan.isPopular ? "default" : "outline"}
                      data-testid={`select-plan-btn-${plan.id}`}
                      onClick={() =>
                        openInquiryModal(`Penawaran ${plan.name} (${plan.schoolTarget})`)
                      }
                    >
                      Pilih {plan.name}
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </Grid>
          )}
        </Flex>
      </Container>
    </Box>
  );
}

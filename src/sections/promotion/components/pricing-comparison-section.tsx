"use client";

import { CheckCircle2, Sparkles, Users } from "lucide-react";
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
      className="border-t border-border bg-card py-16 sm:py-20"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="xs" className="max-w-2xl">
            <Badge variant="secondary" className="w-fit">
              Transparansi Biaya &amp; Lisensi
            </Badge>
            <Typography variant="h2">Paket Harga &amp; Lisensi Sekolah Aksaventra</Typography>
            <Typography variant="muted">
              Skema biaya yang jelas per semester tanpa biaya tersembunyi — mendukung sekolah
              rintisan hingga yayasan multi-kampus.
            </Typography>
          </Flex>

          {isLoading ? (
            <Grid cols={3} gap="md">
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
            <Grid cols={3} gap="md">
              {pricingPlans.map((plan) => (
                <Card
                  key={plan.id}
                  data-testid="pricing-card"
                  className={
                    plan.isPopular
                      ? "relative flex h-full flex-col justify-between border-primary ring-2 ring-primary/20 shadow-md"
                      : "flex h-full flex-col justify-between"
                  }
                >
                  <CardHeader>
                    <Flex align="center" justify="between" gap="sm" wrap="wrap">
                      <Flex align="center" gap="xs" className="text-muted-foreground">
                        <Users className="size-4" aria-hidden="true" />
                        <Typography as="span" variant="caption" className="font-semibold">
                          {plan.schoolTarget}
                        </Typography>
                      </Flex>
                      {plan.isPopular ? (
                        <Badge variant="default">
                          <Sparkles className="size-3" aria-hidden="true" />
                          Paling Populer
                        </Badge>
                      ) : null}
                    </Flex>

                    <CardTitle className="pt-2">{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>

                    <Flex align="baseline" gap="xs" wrap="wrap" className="pt-4">
                      <Typography as="span" variant="h2" tone="primary">
                        {plan.price.format()}
                      </Typography>
                      {!plan.price.isFree() ? (
                        <Typography as="span" variant="caption">
                          {BILLING_CYCLE_LABELS[plan.billingCycle]}
                        </Typography>
                      ) : null}
                    </Flex>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <Separator className="mb-4" />
                    <List className="space-y-2.5">
                      {plan.features.map((feature) => (
                        <ListItem key={feature}>
                          <Flex align="start" gap="sm">
                            <CheckCircle2
                              className="mt-0.5 size-4 shrink-0 text-success"
                              aria-hidden="true"
                            />
                            <Typography as="span" variant="caption" tone="default">
                              {feature}
                            </Typography>
                          </Flex>
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>

                  <CardFooter className="pt-2">
                    <Button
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

"use client";

import { Award, CheckCircle2, Users } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { List, ListItem } from "@/components/ui/list";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Separator } from "@/components/ui/separator";
import { CardSkeleton } from "@/components/ui/skeleton";
import { Typography } from "@/components/ui/typography";
import { BILLING_CYCLE_LABELS } from "@/modules/catalog/domain/pricing-plan";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

export function PricingComparisonSection() {
  const { catalog, getSiteContent, isLoading, openInquiryModal } = usePromotionContext();
  const pricingPlans = catalog?.pricingPlans ?? [];
  const pageContent = getSiteContent("page-harga");

  return (
    <Box
      as="section"
      id="harga"
      data-testid="pricing-comparison-section"
      className="border-b border-border bg-surface-secondary py-16 sm:py-20 lg:py-24"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="xs" className="max-w-3xl">
            {pageContent?.badge ? (
              <Typography variant="caption" tone="primary" className="font-semibold">
                {pageContent.badge}
              </Typography>
            ) : null}
            <Typography variant="h1" className="tracking-tight text-foreground">
              {pageContent?.heading ?? ""}
            </Typography>
            {pageContent?.bodyRichText ? (
              <RichTextContent content={pageContent.bodyRichText} />
            ) : null}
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
                      ? "relative flex h-full flex-col justify-between rounded-2xl border-primary bg-card shadow-lg ring-2 ring-primary"
                      : "flex h-full flex-col justify-between rounded-2xl border-border bg-card shadow-none transition-colors duration-150 hover:border-primary/40"
                  }
                >
                  <CardHeader className="p-6 pb-5 sm:p-7 sm:pb-5">
                    <Flex align="center" justify="between" gap="sm" wrap="wrap">
                      <Flex align="center" gap="xs" className="text-muted-foreground">
                        <Users className="size-4" aria-hidden="true" />
                        <Typography
                          as="span"
                          variant="caption"
                          className="font-semibold text-muted-foreground"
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

                    <CardTitle className="pt-3 text-xl tracking-tight text-foreground">
                      {plan.name}
                    </CardTitle>
                    <Box className="pt-1">
                      <RichTextContent content={plan.description} />
                    </Box>

                    <Flex align="baseline" gap="xs" wrap="wrap" className="pt-5">
                      <Typography
                        as="span"
                        variant="h2"
                        className={
                          plan.isPopular
                            ? "tracking-tight text-primary-text"
                            : "tracking-tight text-foreground"
                        }
                      >
                        {plan.price.format()}
                      </Typography>
                      {!plan.price.isFree() ? (
                        <Typography as="span" variant="caption" className="text-muted-foreground">
                          {BILLING_CYCLE_LABELS[plan.billingCycle]}
                        </Typography>
                      ) : null}
                    </Flex>
                  </CardHeader>

                  <CardContent className="flex-1 px-6 pb-6 pt-0 sm:px-7">
                    <Separator className="mb-5" />
                    <Typography
                      variant="caption"
                      className="mb-3 block font-semibold text-foreground"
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
                            <Typography as="span" variant="caption" className="text-foreground/90">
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

"use client";

import {
  ArrowUpRight,
  Boxes,
  Briefcase,
  Inbox,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Tags,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppLink } from "@/components/ui/link";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Typography } from "@/components/ui/typography";
import type { AuthSessionStatus } from "@/core/auth/client-auth-service";
import { CmsInquiriesTab } from "@/sections/cms/components/cms-inquiries-tab";
import { CmsLoginView } from "@/sections/cms/components/cms-login-view";
import { CmsPricingTab } from "@/sections/cms/components/cms-pricing-tab";
import { CmsProductsTab } from "@/sections/cms/components/cms-products-tab";
import { CmsServicesTab } from "@/sections/cms/components/cms-services-tab";
import { CmsSummaryCards } from "@/sections/cms/components/cms-summary-cards";
import { CmsProvider, useCmsContext } from "@/sections/cms/context/cms-context";

function CmsAuthCheckingSkeleton() {
  return (
    <Box as="main" className="min-h-screen bg-surface-muted py-12">
      <Container className="space-y-8">
        <Flex align="center" justify="between">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-9 w-36" />
        </Flex>
        <Grid cols={4} gap="sm">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </Grid>
        <CardSkeleton className="h-72" />
      </Container>
    </Box>
  );
}

function CmsWorkspaceContent() {
  const {
    authPhase,
    session,
    isAuthSubmitting,
    isLoadingData,
    isMutating,
    dataError,
    feedback,
    catalogSummary,
    inquirySummary,
    clearFeedback,
    refreshAll,
    logout,
  } = useCmsContext();

  if (authPhase === "checking") {
    return <CmsAuthCheckingSkeleton />;
  }

  if (authPhase === "unauthenticated") {
    return <CmsLoginView />;
  }

  return (
    <Box className="min-h-screen bg-surface-muted" data-testid="cms-workspace">
      <Box
        as="header"
        className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur-sm"
        data-testid="cms-header"
      >
        <Container className="py-3.5">
          <Flex direction="responsive" align="center" justify="between" gap="md">
            <Flex align="center" gap="sm">
              <Flex
                align="center"
                justify="center"
                className="size-9 rounded-lg bg-primary text-primary-foreground shadow-xs"
              >
                <ShieldCheck className="size-5" aria-hidden="true" />
              </Flex>
              <Box>
                <Flex align="center" gap="xs">
                  <Typography variant="h4" as="h1" className="leading-none">
                    Aksaventra CMS
                  </Typography>
                  <Badge variant="success">{session?.role ?? "CMS_ADMIN"}</Badge>
                </Flex>
                <Typography variant="caption" className="block">
                  Panel Pengelolaan Katalog Produk, Jasa Sekolah, Harga, &amp; Inquiry
                </Typography>
              </Box>
            </Flex>

            <Flex align="center" gap="xs" wrap="wrap">
              <Button variant="outline" size="sm" asChild>
                <AppLink href="/" data-testid="cms-public-link">
                  Lihat Halaman Publik
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </AppLink>
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isLoadingData || isMutating}
                onClick={() => void refreshAll()}
                data-testid="cms-refresh-btn"
              >
                <RefreshCw
                  className={isLoadingData ? "size-3.5 animate-spin" : "size-3.5"}
                  aria-hidden="true"
                />
                Muat Ulang
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={isAuthSubmitting}
                onClick={() => void logout()}
                data-testid="cms-logout-btn"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                Keluar
              </Button>
            </Flex>
          </Flex>
        </Container>
      </Box>

      <Box as="main" className="py-8">
        <Container className="space-y-6">
          {feedback ? (
            <Alert variant={feedback.tone} data-testid="cms-feedback-alert">
              <Flex align="start" justify="between" gap="md">
                <Box>
                  <AlertTitle>{feedback.title}</AlertTitle>
                  <AlertDescription>{feedback.message}</AlertDescription>
                </Box>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 shrink-0"
                  aria-label="Tutup notifikasi"
                  onClick={clearFeedback}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </Flex>
            </Alert>
          ) : null}

          {dataError ? (
            <Alert variant="destructive" data-testid="cms-data-error">
              <AlertTitle>Gagal Memuat Data CMS</AlertTitle>
              <AlertDescription>{dataError}</AlertDescription>
            </Alert>
          ) : null}

          <CmsSummaryCards />

          <Tabs defaultValue="products">
            <TabsList aria-label="Menu pengelolaan CMS Aksaventra">
              <TabsTrigger value="products" data-testid="cms-tab-products">
                <Boxes className="size-4" aria-hidden="true" />
                Aplikasi Aksaventra
                <Badge variant="outline">{catalogSummary?.totalProducts ?? 0}</Badge>
              </TabsTrigger>
              <TabsTrigger value="services" data-testid="cms-tab-services">
                <Briefcase className="size-4" aria-hidden="true" />
                Jasa Sekolah
                <Badge variant="outline">{catalogSummary?.totalServices ?? 0}</Badge>
              </TabsTrigger>
              <TabsTrigger value="pricing" data-testid="cms-tab-pricing">
                <Tags className="size-4" aria-hidden="true" />
                Paket Harga
                <Badge variant="outline">{catalogSummary?.totalPricingPlans ?? 0}</Badge>
              </TabsTrigger>
              <TabsTrigger value="inquiries" data-testid="cms-tab-inquiries">
                <Inbox className="size-4" aria-hidden="true" />
                Inbox Inquiry
                <Badge variant={(inquirySummary?.newCount ?? 0) > 0 ? "warning" : "outline"}>
                  {inquirySummary?.total ?? 0}
                </Badge>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="products">
              <CmsProductsTab />
            </TabsContent>

            <TabsContent value="services">
              <CmsServicesTab />
            </TabsContent>

            <TabsContent value="pricing">
              <CmsPricingTab />
            </TabsContent>

            <TabsContent value="inquiries">
              <CmsInquiriesTab />
            </TabsContent>
          </Tabs>
        </Container>
      </Box>
    </Box>
  );
}

export interface CmsDashboardSectionProps {
  readonly initialSession?: AuthSessionStatus;
}

export function CmsDashboardSection({ initialSession }: CmsDashboardSectionProps) {
  return (
    <CmsProvider initialSession={initialSession}>
      <CmsWorkspaceContent />
    </CmsProvider>
  );
}

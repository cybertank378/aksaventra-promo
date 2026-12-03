"use client";

import { ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import type { AuthSessionStatus } from "@/core/auth/client-auth-service";
import {
  ADMIN_NAV_ITEMS,
  type AdminSectionKey,
  CmsAdminSidebar,
} from "@/sections/cms/components/cms-admin-sidebar";
import { CmsAdminTopbar } from "@/sections/cms/components/cms-admin-topbar";
import { CmsInquiriesTab } from "@/sections/cms/components/cms-inquiries-tab";
import { CmsLoginView } from "@/sections/cms/components/cms-login-view";
import { CmsPricingTab } from "@/sections/cms/components/cms-pricing-tab";
import { CmsProductsTab } from "@/sections/cms/components/cms-products-tab";
import { CmsServicesTab } from "@/sections/cms/components/cms-services-tab";
import { CmsSiteContentsTab } from "@/sections/cms/components/cms-site-contents-tab";
import { CmsSummaryCards } from "@/sections/cms/components/cms-summary-cards";
import { CmsProvider, useCmsContext } from "@/sections/cms/context/cms-context";

function AdminAuthCheckingSkeleton() {
  return (
    <Flex className="min-h-screen bg-surface-secondary">
      <Box className="hidden w-64 shrink-0 border-r border-border bg-card p-4 lg:block">
        <Skeleton className="mb-6 h-10 w-full" />
        <Flex direction="col" gap="xs">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Flex>
      </Box>
      <Flex direction="col" className="min-w-0 flex-1">
        <Box className="h-16 border-b border-border bg-card px-6 py-3">
          <Skeleton className="h-9 w-56" />
        </Box>
        <Box as="main" className="space-y-6 p-6 lg:p-8">
          <Grid cols={4} gap="sm">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </Grid>
          <CardSkeleton className="h-72" />
        </Box>
      </Flex>
    </Flex>
  );
}

function AdminOverviewPanel({
  onSelectSection,
}: {
  readonly onSelectSection: (section: AdminSectionKey) => void;
}) {
  const { catalogSummary, inquirySummary } = useCmsContext();

  const quickModules: readonly {
    readonly key: AdminSectionKey;
    readonly title: string;
    readonly description: string;
    readonly badgeText: string;
    readonly badgeVariant: "secondary" | "success" | "warning" | "outline";
  }[] = [
    {
      key: "contents",
      title: "Konten Halaman & Rich Text",
      description:
        "Ubah headline, narasi rich text, tombol CTA, dan footer seluruh halaman publik langsung dari database.",
      badgeText: `${catalogSummary?.totalSiteContents ?? 0} Blok`,
      badgeVariant: "secondary",
    },
    {
      key: "products",
      title: "Aplikasi Aksaventra",
      description:
        "Perbarui ringkasan modul CBT Proctoring, Portable Exam Engine, dan integrasi LMS.",
      badgeText: `${catalogSummary?.totalProducts ?? 0} Modul`,
      badgeVariant: "secondary",
    },
    {
      key: "services",
      title: "Jasa Sekolah",
      description:
        "Tambahkan layanan IT sekolah, atur estimasi biaya, dan kontrol visibilitas DRAFT/PUBLISHED.",
      badgeText: `${catalogSummary?.publishedServices ?? 0} Tayang`,
      badgeVariant: "success",
    },
    {
      key: "pricing",
      title: "Paket Harga & Lisensi",
      description:
        "Kelola 4 paket tahunan Cloud VPS & Mini PC Local Hybrid serta daftar benefit sekolah.",
      badgeText: `${catalogSummary?.totalPricingPlans ?? 0} Paket`,
      badgeVariant: "outline",
    },
    {
      key: "inquiries",
      title: "Inbox Inquiry & Audit Log",
      description:
        "Tindak lanjuti permintaan demo sekolah dan pantau log audit mutasi konten secara kronologis.",
      badgeText: `${inquirySummary?.newCount ?? 0} Baru`,
      badgeVariant: (inquirySummary?.newCount ?? 0) > 0 ? "warning" : "outline",
    },
  ];

  return (
    <Flex direction="col" gap="lg" data-testid="admin-overview-panel">
      <CmsSummaryCards />

      <Grid cols={2} gap="md">
        {quickModules.map((moduleItem) => (
          <Card
            key={moduleItem.key}
            className="flex flex-col justify-between rounded-2xl border-border bg-card shadow-none transition-all duration-150 hover:border-primary/50 hover:shadow-xs"
          >
            <CardHeader>
              <Flex align="center" justify="between" gap="sm">
                <CardTitle className="text-lg tracking-tight text-foreground">
                  {moduleItem.title}
                </CardTitle>
                <Badge variant={moduleItem.badgeVariant}>{moduleItem.badgeText}</Badge>
              </Flex>
              <CardDescription className="text-muted-foreground">
                {moduleItem.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" size="sm" onClick={() => onSelectSection(moduleItem.key)}>
                Buka Modul
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </Grid>
    </Flex>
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

  const [activeSection, setActiveSection] = useState<AdminSectionKey>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.scrollX !== 0) {
      window.scrollTo({ left: 0, top: window.scrollY, behavior: "instant" });
    }
  }, []);

  if (authPhase === "checking") {
    return <AdminAuthCheckingSkeleton />;
  }

  if (authPhase === "unauthenticated") {
    return <CmsLoginView redirectTo="/admin" />;
  }

  const activeMeta = ADMIN_NAV_ITEMS.find((item) => item.key === activeSection) ?? {
    key: "overview" as const,
    label: "Ringkasan",
    group: "Utama",
    subtitle: "Pantau ringkasan katalog layanan, paket harga, dan permintaan sekolah masuk.",
    testId: "admin-nav-overview",
    icon: ADMIN_NAV_ITEMS[0]?.icon ?? ArrowRight,
  };

  const counts = {
    siteContents: catalogSummary?.totalSiteContents ?? 0,
    products: catalogSummary?.totalProducts ?? 0,
    services: catalogSummary?.totalServices ?? 0,
    pricing: catalogSummary?.totalPricingPlans ?? 0,
    inquiries: inquirySummary?.total ?? 0,
    newInquiries: inquirySummary?.newCount ?? 0,
  };

  return (
    <Flex
      className="min-h-screen w-full overflow-x-clip bg-surface-secondary"
      data-testid="cms-workspace"
    >
      <CmsAdminSidebar
        activeSection={activeSection}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        counts={counts}
        isLoggingOut={isAuthSubmitting}
        onSelectSection={setActiveSection}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={() => void logout()}
      />

      <Flex direction="col" className="min-w-0 flex-1">
        <CmsAdminTopbar
          activeMeta={activeMeta}
          roleLabel={session?.role ?? "CMS_ADMIN"}
          sidebarCollapsed={sidebarCollapsed}
          mobileSidebarOpen={mobileSidebarOpen}
          isRefreshing={isLoadingData || isMutating}
          isLoggingOut={isAuthSubmitting}
          onToggleDesktopSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onRefresh={() => void refreshAll()}
          onLogout={() => void logout()}
        />

        <Box as="main" className="min-w-0 flex-1 overflow-x-clip px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
          <Flex direction="col" gap="lg" className="mx-auto w-full min-w-0 max-w-[1440px]">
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
                    className="size-8 shrink-0"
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
                <AlertTitle>Gagal Memuat Data Admin</AlertTitle>
                <AlertDescription>{dataError}</AlertDescription>
              </Alert>
            ) : null}

            {activeSection === "overview" ? (
              <AdminOverviewPanel onSelectSection={setActiveSection} />
            ) : null}
            {activeSection === "contents" ? <CmsSiteContentsTab /> : null}
            {activeSection === "products" ? <CmsProductsTab /> : null}
            {activeSection === "services" ? <CmsServicesTab /> : null}
            {activeSection === "pricing" ? <CmsPricingTab /> : null}
            {activeSection === "inquiries" ? <CmsInquiriesTab /> : null}
          </Flex>
        </Box>
      </Flex>
    </Flex>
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

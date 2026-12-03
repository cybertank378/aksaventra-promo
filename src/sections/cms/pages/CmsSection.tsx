"use client";

import { ArrowRight, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import type { AuthSessionStatus } from "@/core/auth/client-auth-service";
import {
  ADMIN_NAV_ITEMS,
  type AdminSectionKey,
  CmsAdminSidebar,
  CmsAdminTopbar,
} from "@/sections/cms/molecules/CmsNavigationChrome";
import { CmsDetailView } from "@/sections/cms/organisms/CmsDetailView";
import { CmsPricingView } from "@/sections/cms/organisms/CmsPricingView";
import { CmsProductsView } from "@/sections/cms/organisms/CmsProductsView";
import { CmsServicesView } from "@/sections/cms/organisms/CmsServicesView";
import { CmsSiteContentsView } from "@/sections/cms/organisms/CmsSiteContentsView";
import { CmsView } from "@/sections/cms/organisms/CmsView";
import { CmsProvider, useCmsContext } from "@/sections/cms/pages/CmsContext";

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

function CmsWorkspaceContent() {
  const {
    authPhase,
    session,
    isAuthSubmitting,
    isLoadingData,
    isMutating,
    dataError,
    feedback,
    snapshot,
    catalogSummary,
    auditLogs,
    inquiries,
    inquirySummary,
    notificationStatus,
    clearFeedback,
    refreshAll,
    logout,
    createCatalogItem,
    updateCatalogItem,
    deleteCatalogItem,
    togglePublicationStatus,
    updateInquiryStatus,
  } = useCmsContext();

  const router = useRouter();
  const [activeSection, setActiveSection] = useState<AdminSectionKey>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.scrollX !== 0) {
      window.scrollTo({ left: 0, top: window.scrollY, behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    if (authPhase === "unauthenticated") {
      router.replace("/login");
    }
  }, [authPhase, router]);

  if (authPhase === "checking" || authPhase === "unauthenticated") {
    return <AdminAuthCheckingSkeleton />;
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
              <CmsView
                catalogSummary={catalogSummary}
                inquirySummary={inquirySummary}
                isLoadingData={isLoadingData}
                onSelectSection={setActiveSection}
              />
            ) : null}
            {activeSection === "contents" ? (
              <CmsSiteContentsView
                siteContents={snapshot?.siteContents ?? []}
                isLoadingData={isLoadingData}
                isMutating={isMutating}
                onUpdateCatalogItem={updateCatalogItem}
              />
            ) : null}
            {activeSection === "products" ? (
              <CmsProductsView
                products={snapshot?.products ?? []}
                isLoadingData={isLoadingData}
                isMutating={isMutating}
                onCreateCatalogItem={createCatalogItem}
                onUpdateCatalogItem={updateCatalogItem}
                onDeleteCatalogItem={deleteCatalogItem}
                onTogglePublicationStatus={togglePublicationStatus}
              />
            ) : null}
            {activeSection === "services" ? (
              <CmsServicesView
                services={snapshot?.services ?? []}
                isLoadingData={isLoadingData}
                isMutating={isMutating}
                onCreateCatalogItem={createCatalogItem}
                onUpdateCatalogItem={updateCatalogItem}
                onDeleteCatalogItem={deleteCatalogItem}
                onTogglePublicationStatus={togglePublicationStatus}
              />
            ) : null}
            {activeSection === "pricing" ? (
              <CmsPricingView
                plans={snapshot?.pricingPlans ?? []}
                isLoadingData={isLoadingData}
                isMutating={isMutating}
                onCreateCatalogItem={createCatalogItem}
                onUpdateCatalogItem={updateCatalogItem}
                onDeleteCatalogItem={deleteCatalogItem}
                onTogglePublicationStatus={togglePublicationStatus}
              />
            ) : null}
            {activeSection === "inquiries" ? (
              <CmsDetailView
                inquiries={inquiries}
                inquirySummary={inquirySummary}
                notificationStatus={notificationStatus}
                auditLogs={auditLogs}
                isLoadingData={isLoadingData}
                isMutating={isMutating}
                onUpdateInquiryStatus={updateInquiryStatus}
              />
            ) : null}
          </Flex>
        </Box>
      </Flex>
    </Flex>
  );
}

export interface CmsSectionProps {
  readonly initialSession?: AuthSessionStatus;
}

export function CmsSection({ initialSession }: CmsSectionProps) {
  return (
    <CmsProvider initialSession={initialSession}>
      <CmsWorkspaceContent />
    </CmsProvider>
  );
}

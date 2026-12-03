"use client";

import { LayoutDashboard, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Flex } from "@/components/ui/flex";
import type { CustomerAccountPublicDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import type { PortalCatalogOptions } from "@/sections/portal/molecules/PortalFormView";
import {
  PORTAL_NAV_ITEMS,
  type PortalSectionKey,
  PortalSidebar,
  PortalTopbar,
} from "@/sections/portal/molecules/PortalNavigationChrome";
import { CreatePortalDemoView } from "@/sections/portal/organisms/CreatePortalDemoView";
import { CreatePortalPartnershipView } from "@/sections/portal/organisms/CreatePortalPartnershipView";
import { PortalDetailView } from "@/sections/portal/organisms/PortalDetailView";
import { PortalView } from "@/sections/portal/organisms/PortalView";
import { PortalProvider, usePortalContext } from "@/sections/portal/pages/PortalContext";

function PortalWorkspaceContent() {
  const {
    customer,
    catalogOptions,
    inquiries,
    summary,
    isLoadingInquiries,
    isSubmittingRequest,
    isLoggingOut,
    dataError,
    feedback,
    clearFeedback,
    refreshInquiries,
    submitPortalRequest,
    logout,
  } = usePortalContext();

  const [activeSection, setActiveSection] = useState<PortalSectionKey>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.scrollX !== 0) {
      window.scrollTo({ left: 0, top: window.scrollY, behavior: "instant" });
    }
  }, []);

  const activeMeta = PORTAL_NAV_ITEMS.find((item) => item.key === activeSection) ?? {
    key: "overview" as const,
    label: "Ringkasan Portal",
    group: "Utama",
    subtitle: "Pantau profil instansi sekolah, ringkasan pengajuan, dan progres tindak lanjut.",
    testId: "portal-nav-overview",
    icon: LayoutDashboard,
  };

  return (
    <Flex
      className="min-h-screen w-full overflow-x-clip bg-surface-secondary"
      data-testid="portal-workspace"
    >
      <PortalSidebar
        activeSection={activeSection}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        schoolName={customer.schoolName}
        contactName={customer.contactName}
        totalRequests={summary.total}
        activeRequests={summary.activeCount}
        isLoggingOut={isLoggingOut}
        onSelectSection={setActiveSection}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={() => void logout()}
      />

      <Flex direction="col" className="min-w-0 flex-1">
        <PortalTopbar
          activeMeta={activeMeta}
          schoolName={customer.schoolName}
          sidebarCollapsed={sidebarCollapsed}
          mobileSidebarOpen={mobileSidebarOpen}
          isRefreshing={isLoadingInquiries || isSubmittingRequest}
          isLoggingOut={isLoggingOut}
          onToggleDesktopSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onRefresh={() => void refreshInquiries()}
          onLogout={() => void logout()}
        />

        <Box as="main" className="min-w-0 flex-1 overflow-x-clip px-4 py-6 sm:px-5 lg:px-6 lg:py-8">
          <Flex direction="col" gap="lg" className="mx-auto w-full min-w-0 max-w-[1440px]">
            {feedback ? (
              <Alert variant={feedback.tone} data-testid="portal-feedback-alert">
                <Flex align="start" justify="between" gap="md">
                  <Box>
                    <AlertTitle>{feedback.title}</AlertTitle>
                    <AlertDescription>{feedback.message}</AlertDescription>
                  </Box>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    aria-label="Tutup notifikasi portal"
                    onClick={clearFeedback}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </Button>
                </Flex>
              </Alert>
            ) : null}

            {dataError ? (
              <Alert variant="destructive" data-testid="portal-data-error">
                <AlertTitle>Gagal Memuat Data Portal</AlertTitle>
                <AlertDescription>{dataError}</AlertDescription>
              </Alert>
            ) : null}

            {activeSection === "overview" ? (
              <PortalView
                customer={customer}
                inquiries={inquiries}
                summary={summary}
                isLoadingInquiries={isLoadingInquiries}
                onSelectSection={setActiveSection}
              />
            ) : null}
            {activeSection === "demo" ? (
              <CreatePortalDemoView
                customer={customer}
                catalogOptions={catalogOptions}
                isSubmitting={isSubmittingRequest}
                onSubmitRequest={submitPortalRequest}
                onViewHistory={() => setActiveSection("history")}
              />
            ) : null}
            {activeSection === "partnership" ? (
              <CreatePortalPartnershipView
                customer={customer}
                catalogOptions={catalogOptions}
                isSubmitting={isSubmittingRequest}
                onSubmitRequest={submitPortalRequest}
                onViewHistory={() => setActiveSection("history")}
              />
            ) : null}
            {activeSection === "history" ? (
              <PortalDetailView
                inquiries={inquiries}
                summary={summary}
                isLoadingInquiries={isLoadingInquiries}
                onSelectSection={setActiveSection}
              />
            ) : null}
          </Flex>
        </Box>
      </Flex>
    </Flex>
  );
}

export interface PortalSectionProps {
  readonly initialCustomer: CustomerAccountPublicDTO;
  readonly catalogOptions: PortalCatalogOptions;
}

export function PortalSection({ initialCustomer, catalogOptions }: PortalSectionProps) {
  return (
    <PortalProvider initialCustomer={initialCustomer} catalogOptions={catalogOptions}>
      <PortalWorkspaceContent />
    </PortalProvider>
  );
}

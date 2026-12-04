"use client";

import {
  ArrowUpRight,
  Building2,
  ClipboardList,
  Handshake,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  RefreshCw,
  X,
} from "lucide-react";
import type * as React from "react";
import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";

export type PortalSectionKey = "overview" | "demo" | "partnership" | "history";

export interface PortalNavItemMeta {
  readonly key: PortalSectionKey;
  readonly label: string;
  readonly group: string;
  readonly subtitle: string;
  readonly testId: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

export const PORTAL_NAV_ITEMS: readonly PortalNavItemMeta[] = [
  {
    key: "overview",
    label: "Ringkasan Portal",
    group: "Utama",
    subtitle: "Pantau profil instansi sekolah, ringkasan pengajuan, dan progres tindak lanjut.",
    testId: "portal-nav-overview",
    icon: LayoutDashboard,
  },
  {
    key: "demo",
    label: "Ajukan Demo",
    group: "Formulir Pengajuan",
    subtitle: "Jadwalkan simulasi live CBT Proctoring, Portable Exam Engine, dan integrasi LMS.",
    testId: "portal-nav-demo",
    icon: Presentation,
  },
  {
    key: "partnership",
    label: "Ajukan Kerja Sama",
    group: "Formulir Pengajuan",
    subtitle: "Kirim permintaan penawaran resmi, draf RAB dana BOS, dan jadwal implementasi.",
    testId: "portal-nav-partnership",
    icon: Handshake,
  },
  {
    key: "history",
    label: "Riwayat & Status",
    group: "Pelacakan",
    subtitle: "Lacak seluruh pengajuan demo dan kerja sama sekolah Anda secara real-time.",
    testId: "portal-nav-history",
    icon: ClipboardList,
  },
] as const;

const PORTAL_NAV_GROUPS = ["Utama", "Formulir Pengajuan", "Pelacakan"] as const;

export interface PortalSidebarProps {
  readonly activeSection: PortalSectionKey;
  readonly collapsed: boolean;
  readonly mobileOpen: boolean;
  readonly schoolName: string;
  readonly contactName: string;
  readonly totalRequests: number;
  readonly activeRequests: number;
  readonly isLoggingOut: boolean;
  readonly onSelectSection: (section: PortalSectionKey) => void;
  readonly onCloseMobile: () => void;
  readonly onLogout: () => void;
}

function PortalSidebarContent({
  activeSection,
  collapsed,
  schoolName,
  contactName,
  totalRequests,
  activeRequests,
  isLoggingOut,
  showCloseButton,
  onSelectSection,
  onCloseMobile,
  onLogout,
}: PortalSidebarProps & { readonly showCloseButton: boolean }) {
  return (
    <Flex direction="col" className="h-full bg-card">
      <Flex
        align="center"
        justify={collapsed ? "center" : "between"}
        gap="sm"
        className="h-16 shrink-0 border-b border-border px-4"
      >
        <Flex align="center" gap="sm" className="min-w-0">
          <Flex
            align="center"
            justify="center"
            className="size-9 shrink-0 rounded-lg bg-primary text-primary-foreground shadow-xs"
          >
            <Building2 className="size-5" aria-hidden="true" />
          </Flex>
          {!collapsed ? (
            <Flex direction="col" className="min-w-0">
              <Typography
                as="span"
                variant="h4"
                className="truncate leading-none tracking-tight text-foreground"
              >
                Aksaventra
              </Typography>
              <Typography as="span" variant="caption" className="truncate text-muted-foreground">
                Portal Pelanggan
              </Typography>
            </Flex>
          ) : null}
        </Flex>

        {showCloseButton ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Tutup navigasi portal"
            onClick={onCloseMobile}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </Flex>

      {!collapsed ? (
        <Box className="border-b border-border/70 bg-surface-secondary/60 px-4 py-3">
          <Typography variant="caption" className="font-semibold text-primary-text">
            Akun Terverifikasi
          </Typography>
          <Typography variant="body" className="truncate font-semibold text-foreground">
            {schoolName}
          </Typography>
          <Typography variant="caption" className="truncate">
            {contactName}
          </Typography>
        </Box>
      ) : null}

      <Box
        as="nav"
        aria-label="Menu navigasi portal pelanggan"
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <Flex direction="col" gap="md">
          {PORTAL_NAV_GROUPS.map((groupName) => {
            const items = PORTAL_NAV_ITEMS.filter((item) => item.group === groupName);
            return (
              <Flex key={groupName} direction="col" gap="xs">
                {!collapsed ? (
                  <Typography
                    variant="caption"
                    className="px-2.5 font-semibold text-muted-foreground"
                  >
                    {groupName}
                  </Typography>
                ) : (
                  <Separator className="mx-auto my-1 w-6" />
                )}

                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.key;

                  return (
                    <Button
                      key={item.key}
                      variant="ghost"
                      aria-current={isActive ? "page" : undefined}
                      aria-label={item.label}
                      title={collapsed ? item.label : undefined}
                      data-testid={item.testId}
                      className={cn(
                        "h-11 w-full rounded-lg border px-2.5 font-medium transition-colors",
                        collapsed ? "justify-center px-0" : "justify-between",
                        isActive
                          ? "border-primary/30 bg-secondary font-semibold text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground"
                          : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                      onClick={() => {
                        onSelectSection(item.key);
                        onCloseMobile();
                      }}
                    >
                      <Flex align="center" gap="sm" className="min-w-0">
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            isActive ? "text-primary-text" : "text-muted-foreground",
                          )}
                          aria-hidden="true"
                        />
                        {!collapsed ? (
                          <Typography
                            as="span"
                            variant="body"
                            className={cn(
                              "truncate text-sm",
                              isActive
                                ? "font-semibold text-secondary-foreground"
                                : "text-foreground/90",
                            )}
                          >
                            {item.label}
                          </Typography>
                        ) : null}
                      </Flex>

                      {!collapsed && item.key === "history" ? (
                        <Badge
                          variant={activeRequests > 0 ? "secondary" : "outline"}
                          className="shrink-0 tabular-nums"
                        >
                          {totalRequests}
                        </Badge>
                      ) : null}
                    </Button>
                  );
                })}
              </Flex>
            );
          })}
        </Flex>
      </Box>

      <Box className="shrink-0 border-t border-border p-3">
        <Flex direction="col" gap="xs">
          <Button
            variant="outline"
            size="sm"
            asChild
            className={cn(
              "h-11 w-full md:h-10",
              collapsed ? "justify-center px-0" : "justify-start",
            )}
          >
            <AppLink
              href="/"
              aria-label="Lihat Website Aksaventra"
              title={collapsed ? "Lihat Website Aksaventra" : undefined}
              data-testid="portal-public-link"
              className="text-foreground no-underline hover:text-foreground"
            >
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed ? (
                <Typography as="span" variant="caption" className="font-semibold text-foreground">
                  Lihat Website Publik
                </Typography>
              ) : null}
            </AppLink>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={isLoggingOut}
            aria-label="Keluar Portal Pelanggan"
            title={collapsed ? "Keluar Portal Pelanggan" : undefined}
            data-testid="portal-logout-btn"
            className={cn(
              "h-11 w-full text-foreground hover:bg-destructive-subtle hover:text-destructive-subtle-foreground md:h-10",
              collapsed ? "justify-center px-0" : "justify-start",
            )}
            onClick={onLogout}
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed ? (
              <Typography as="span" variant="caption" className="font-semibold text-current">
                {isLoggingOut ? "Mengakhiri Sesi..." : "Keluar Portal"}
              </Typography>
            ) : null}
          </Button>
        </Flex>
      </Box>
    </Flex>
  );
}

export function PortalSidebar(props: PortalSidebarProps) {
  useEffect(() => {
    if (!props.mobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        props.onCloseMobile();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [props.mobileOpen, props.onCloseMobile]);

  return (
    <>
      <Box
        as="aside"
        data-testid="portal-sidebar"
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex",
          props.collapsed ? "w-20" : "w-64",
        )}
      >
        <PortalSidebarContent {...props} showCloseButton={false} />
      </Box>

      {props.mobileOpen ? (
        <Box
          id="portal-mobile-sidebar"
          data-testid="portal-mobile-sidebar"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <Button
            variant="ghost"
            aria-label="Tutup latar belakang sidebar portal"
            className="fixed inset-0 h-full w-full rounded-none bg-slate-950/50 p-0 hover:bg-slate-950/50"
            onClick={props.onCloseMobile}
          />
          <Box
            as="aside"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-xl"
          >
            <PortalSidebarContent {...props} collapsed={false} showCloseButton={true} />
          </Box>
        </Box>
      ) : null}
    </>
  );
}

export interface PortalTopbarProps {
  readonly activeMeta: PortalNavItemMeta;
  readonly schoolName: string;
  readonly sidebarCollapsed: boolean;
  readonly mobileSidebarOpen: boolean;
  readonly isRefreshing: boolean;
  readonly isLoggingOut: boolean;
  readonly onToggleDesktopSidebar: () => void;
  readonly onOpenMobileSidebar: () => void;
  readonly onRefresh: () => void;
  readonly onLogout: () => void;
}

export function PortalTopbar({
  activeMeta,
  schoolName,
  sidebarCollapsed,
  mobileSidebarOpen,
  isRefreshing,
  isLoggingOut,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
  onRefresh,
  onLogout,
}: PortalTopbarProps) {
  return (
    <Box
      as="header"
      data-testid="portal-topbar"
      className="sticky top-0 z-30 h-16 shrink-0 border-b border-border bg-card/90 backdrop-blur-md"
    >
      <Flex align="center" justify="between" gap="sm" className="h-full px-4 sm:px-6 lg:px-8">
        <Flex align="center" gap="sm" className="min-w-0">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            aria-expanded={mobileSidebarOpen}
            aria-controls="portal-mobile-sidebar"
            data-testid="portal-mobile-sidebar-toggle"
            onClick={onOpenMobileSidebar}
          >
            <Menu className="size-4" aria-hidden="true" />
            <Typography as="span" variant="caption" className="font-semibold text-foreground">
              Menu
            </Typography>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            aria-expanded={!sidebarCollapsed}
            aria-label={sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            data-testid="portal-sidebar-collapse-btn"
            onClick={onToggleDesktopSidebar}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="size-4 text-foreground" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-4 text-foreground" aria-hidden="true" />
            )}
          </Button>

          <Separator orientation="vertical" className="hidden h-6 sm:block" />

          <Flex direction="col" className="min-w-0">
            <Flex align="center" gap="xs" className="min-w-0">
              <Typography
                as="span"
                variant="caption"
                className="hidden text-muted-foreground sm:inline"
              >
                Portal / {activeMeta.group} /
              </Typography>
              <Typography
                as="h1"
                variant="h4"
                className="truncate text-base leading-tight tracking-tight text-foreground"
              >
                {activeMeta.label}
              </Typography>
            </Flex>
            <Typography
              variant="caption"
              className="hidden truncate text-muted-foreground md:block"
            >
              {activeMeta.subtitle}
            </Typography>
          </Flex>
        </Flex>

        <Flex align="center" gap="xs" className="shrink-0">
          <Badge variant="secondary" className="hidden max-w-48 truncate sm:inline-flex">
            <Building2 className="size-3 shrink-0" aria-hidden="true" />
            <Typography as="span" variant="caption" className="truncate font-semibold text-current">
              {schoolName}
            </Typography>
          </Badge>

          <ThemeToggle />

          <Button
            variant="outline"
            size="sm"
            disabled={isRefreshing}
            data-testid="portal-refresh-btn"
            onClick={onRefresh}
          >
            <RefreshCw
              className={isRefreshing ? "size-3.5 animate-spin" : "size-3.5"}
              aria-hidden="true"
            />
            <Typography
              as="span"
              variant="caption"
              className="hidden font-semibold text-foreground sm:inline"
            >
              Muat Ulang
            </Typography>
          </Button>

          <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex">
            <AppLink href="/" className="text-foreground no-underline hover:text-foreground">
              <Typography as="span" variant="caption" className="font-semibold text-foreground">
                Beranda
              </Typography>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </AppLink>
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={isLoggingOut}
            className="hidden sm:inline-flex"
            aria-label="Keluar dari portal pelanggan"
            onClick={onLogout}
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            <Typography as="span" variant="caption" className="font-semibold text-foreground">
              Keluar
            </Typography>
          </Button>
        </Flex>
      </Flex>
    </Box>
  );
}

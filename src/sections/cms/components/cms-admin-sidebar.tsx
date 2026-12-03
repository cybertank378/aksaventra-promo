"use client";

import {
  ArrowUpRight,
  Boxes,
  Briefcase,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Tags,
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
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";

export type AdminSectionKey =
  | "overview"
  | "contents"
  | "products"
  | "services"
  | "pricing"
  | "inquiries";

export interface AdminNavItemMeta {
  readonly key: AdminSectionKey;
  readonly label: string;
  readonly group: string;
  readonly subtitle: string;
  readonly testId: string;
  readonly icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: readonly AdminNavItemMeta[] = [
  {
    key: "overview",
    label: "Ringkasan",
    group: "Utama",
    subtitle:
      "Pantau ringkasan konten halaman, katalog layanan, paket harga, dan permintaan sekolah.",
    testId: "admin-nav-overview",
    icon: LayoutDashboard,
  },
  {
    key: "contents",
    label: "Konten Halaman",
    group: "Katalog",
    subtitle:
      "Ubah headline, narasi rich text, tombol CTA, dan teks footer langsung dari database.",
    testId: "cms-tab-contents",
    icon: FileText,
  },
  {
    key: "products",
    label: "Aplikasi Aksaventra",
    group: "Katalog",
    subtitle: "Kelola pilar modul aplikasi CBT Proctoring, Portable Exam Engine, dan LMS Sync.",
    testId: "cms-tab-products",
    icon: Boxes,
  },
  {
    key: "services",
    label: "Jasa Sekolah",
    group: "Katalog",
    subtitle: "Atur layanan implementasi IT sekolah, harga, serta status tayang DRAFT/PUBLISHED.",
    testId: "cms-tab-services",
    icon: Briefcase,
  },
  {
    key: "pricing",
    label: "Paket Harga",
    group: "Katalog",
    subtitle: "Kelola skema paket tahunan Cloud VPS & Mini PC Hybrid beserta daftar benefit.",
    testId: "cms-tab-pricing",
    icon: Tags,
  },
  {
    key: "inquiries",
    label: "Inbox Inquiry",
    group: "Operasional",
    subtitle: "Tindak lanjuti permintaan demo sekolah dan tinjau catatan audit sistem.",
    testId: "cms-tab-inquiries",
    icon: Inbox,
  },
] as const;

export interface AdminSidebarCounts {
  readonly siteContents: number;
  readonly products: number;
  readonly services: number;
  readonly pricing: number;
  readonly inquiries: number;
  readonly newInquiries: number;
}

export interface CmsAdminSidebarProps {
  readonly activeSection: AdminSectionKey;
  readonly collapsed: boolean;
  readonly mobileOpen: boolean;
  readonly counts: AdminSidebarCounts;
  readonly isLoggingOut: boolean;
  readonly onSelectSection: (section: AdminSectionKey) => void;
  readonly onCloseMobile: () => void;
  readonly onLogout: () => void;
}

function resolveBadge(
  key: AdminSectionKey,
  counts: AdminSidebarCounts,
): { readonly value: number; readonly variant: "outline" | "warning" } | null {
  if (key === "contents") {
    return { value: counts.siteContents, variant: "outline" };
  }
  if (key === "products") {
    return { value: counts.products, variant: "outline" };
  }
  if (key === "services") {
    return { value: counts.services, variant: "outline" };
  }
  if (key === "pricing") {
    return { value: counts.pricing, variant: "outline" };
  }
  if (key === "inquiries") {
    return {
      value: counts.inquiries,
      variant: counts.newInquiries > 0 ? "warning" : "outline",
    };
  }
  return null;
}

const NAV_GROUPS = ["Utama", "Katalog", "Operasional"] as const;

function SidebarContent({
  activeSection,
  collapsed,
  counts,
  isLoggingOut,
  showCloseButton,
  onSelectSection,
  onCloseMobile,
  onLogout,
}: {
  readonly activeSection: AdminSectionKey;
  readonly collapsed: boolean;
  readonly counts: AdminSidebarCounts;
  readonly isLoggingOut: boolean;
  readonly showCloseButton: boolean;
  readonly onSelectSection: (section: AdminSectionKey) => void;
  readonly onCloseMobile: () => void;
  readonly onLogout: () => void;
}) {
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
            <ShieldCheck className="size-5" aria-hidden="true" />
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
                Admin Console
              </Typography>
            </Flex>
          ) : null}
        </Flex>

        {showCloseButton ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Tutup navigasi sidebar"
            onClick={onCloseMobile}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </Flex>

      <Box as="nav" aria-label="Menu navigasi admin" className="flex-1 overflow-y-auto px-3 py-4">
        <Flex direction="col" gap="md">
          {NAV_GROUPS.map((groupName) => {
            const items = ADMIN_NAV_ITEMS.filter((item) => item.group === groupName);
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
                  const badge = resolveBadge(item.key, counts);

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

                      {!collapsed && badge ? (
                        <Badge variant={badge.variant} className="shrink-0 tabular-nums">
                          {badge.value}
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
              aria-label="Lihat Halaman Publik"
              title={collapsed ? "Lihat Halaman Publik" : undefined}
              data-testid="cms-public-link"
              className="text-foreground no-underline hover:text-foreground"
            >
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed ? (
                <Typography as="span" variant="caption" className="font-semibold text-foreground">
                  Lihat Halaman Publik
                </Typography>
              ) : null}
            </AppLink>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={isLoggingOut}
            aria-label="Keluar Sesi Admin"
            title={collapsed ? "Keluar Sesi Admin" : undefined}
            data-testid="cms-logout-btn"
            className={cn(
              "h-11 w-full text-foreground hover:bg-destructive-subtle hover:text-destructive-subtle-foreground md:h-10",
              collapsed ? "justify-center px-0" : "justify-start",
            )}
            onClick={onLogout}
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed ? (
              <Typography as="span" variant="caption" className="font-semibold text-current">
                {isLoggingOut ? "Mengakhiri Sesi..." : "Keluar Sesi"}
              </Typography>
            ) : null}
          </Button>
        </Flex>
      </Box>
    </Flex>
  );
}

export function CmsAdminSidebar({
  activeSection,
  collapsed,
  mobileOpen,
  counts,
  isLoggingOut,
  onSelectSection,
  onCloseMobile,
  onLogout,
}: CmsAdminSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      <Box
        as="aside"
        data-testid="admin-sidebar"
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex",
          collapsed ? "w-20" : "w-64",
        )}
      >
        <SidebarContent
          activeSection={activeSection}
          collapsed={collapsed}
          counts={counts}
          isLoggingOut={isLoggingOut}
          showCloseButton={false}
          onSelectSection={onSelectSection}
          onCloseMobile={onCloseMobile}
          onLogout={onLogout}
        />
      </Box>

      {mobileOpen ? (
        <Box
          id="admin-mobile-sidebar"
          data-testid="admin-mobile-sidebar"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <Button
            variant="ghost"
            aria-label="Tutup latar belakang sidebar"
            className="fixed inset-0 h-full w-full rounded-none bg-slate-950/50 p-0 hover:bg-slate-950/50"
            onClick={onCloseMobile}
          />
          <Box
            as="aside"
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-xl"
          >
            <SidebarContent
              activeSection={activeSection}
              collapsed={false}
              counts={counts}
              isLoggingOut={isLoggingOut}
              showCloseButton={true}
              onSelectSection={onSelectSection}
              onCloseMobile={onCloseMobile}
              onLogout={onLogout}
            />
          </Box>
        </Box>
      ) : null}
    </>
  );
}

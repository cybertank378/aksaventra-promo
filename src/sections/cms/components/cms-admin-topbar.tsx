"use client";

import {
  ArrowUpRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Typography } from "@/components/ui/typography";
import type { AdminNavItemMeta } from "@/sections/cms/components/cms-admin-sidebar";

export interface CmsAdminTopbarProps {
  readonly activeMeta: AdminNavItemMeta;
  readonly roleLabel: string;
  readonly sidebarCollapsed: boolean;
  readonly mobileSidebarOpen: boolean;
  readonly isRefreshing: boolean;
  readonly isLoggingOut: boolean;
  readonly onToggleDesktopSidebar: () => void;
  readonly onOpenMobileSidebar: () => void;
  readonly onRefresh: () => void;
  readonly onLogout: () => void;
}

export function CmsAdminTopbar({
  activeMeta,
  roleLabel,
  sidebarCollapsed,
  mobileSidebarOpen,
  isRefreshing,
  isLoggingOut,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
  onRefresh,
  onLogout,
}: CmsAdminTopbarProps) {
  return (
    <Box
      as="header"
      data-testid="admin-topbar"
      className="sticky top-0 z-30 h-16 shrink-0 border-b border-border bg-card/90 backdrop-blur-md"
    >
      <Flex align="center" justify="between" gap="sm" className="h-full px-4 sm:px-6 lg:px-8">
        <Flex align="center" gap="sm" className="min-w-0">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            aria-expanded={mobileSidebarOpen}
            aria-controls="admin-mobile-sidebar"
            data-testid="admin-mobile-sidebar-toggle"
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
            data-testid="admin-sidebar-collapse-btn"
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
                Admin / {activeMeta.group} /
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
          <Badge variant="success" className="hidden sm:inline-flex">
            <ShieldCheck className="size-3" aria-hidden="true" />
            {roleLabel}
          </Badge>

          <ThemeToggle />

          <Button
            variant="outline"
            size="sm"
            disabled={isRefreshing}
            data-testid="cms-refresh-btn"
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
                Publik
              </Typography>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </AppLink>
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={isLoggingOut}
            className="hidden sm:inline-flex"
            aria-label="Keluar dari sesi admin"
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

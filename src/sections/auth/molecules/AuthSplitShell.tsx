"use client";

import { ArrowLeft } from "lucide-react";
import type * as React from "react";
import { Box } from "@/components/ui/box";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppImage } from "@/components/ui/image";
import { AppLink } from "@/components/ui/link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Typography } from "@/components/ui/typography";
import { AuthBrandLogo, AuthRotatingQuote } from "@/sections/auth/atoms/AuthBrandEmblem";
import {
  AUTH_HERO_META,
  type AuthAudience,
  AuthHeroView,
} from "@/sections/auth/molecules/AuthHeroView";

export interface AuthSplitShellProps {
  readonly audience: AuthAudience;
  readonly title: string;
  readonly subtitle: string;
  readonly rootTestId: string;
  readonly children: React.ReactNode;
}

export function AuthSplitShell({
  audience,
  title,
  subtitle,
  rootTestId,
  children,
}: AuthSplitShellProps) {
  const heroMeta = AUTH_HERO_META[audience];

  return (
    <Box
      as="main"
      data-testid={rootTestId}
      className="grid min-h-screen w-full grid-cols-1 gap-4 overflow-x-clip bg-background p-4 sm:gap-6 sm:p-6 lg:grid-cols-2"
    >
      <AuthHeroView audience={audience} />

      <Grid className="min-w-0 grid-cols-1 grid-rows-[auto_1fr] gap-4">
        <Flex
          align="center"
          justify="between"
          gap="sm"
          className="min-w-0 rounded-[28px] bg-[#6366f1] px-4 py-2.5 text-white shadow-xs dark:bg-[#3730a3] sm:px-5 sm:py-3"
        >
          <AuthRotatingQuote />
          <Box className="shrink-0">
            <ThemeToggle className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white" />
          </Box>
        </Flex>

        <Box className="grid min-w-0 overflow-hidden rounded-[32px] border border-border/70 bg-[#f8f9fb] p-6 dark:bg-card sm:p-10">
          <Flex direction="col" align="center" justify="center" className="min-w-0">
            <Box className="w-full max-w-md min-w-0">
              <Flex align="center" justify="between" gap="sm" className="mb-4 lg:hidden">
                <AppLink
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground no-underline hover:text-foreground"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  Kembali ke Beranda
                </AppLink>
                <Typography variant="caption" tone="primary" className="font-semibold">
                  {heroMeta.pillLabel}
                </Typography>
              </Flex>

              <Box className="mb-5 overflow-hidden rounded-2xl border border-border bg-[#161540] shadow-xs lg:hidden">
                <AppImage
                  src={heroMeta.imageSrc}
                  alt={heroMeta.imageAlt}
                  width={1280}
                  height={720}
                  className="h-32 w-full object-cover sm:h-40"
                />
              </Box>

              <Flex justify="center" className="mb-5">
                <AuthBrandLogo />
              </Flex>

              <Flex direction="col" align="center" gap="xs" className="mb-6 text-center">
                <Typography
                  variant="h2"
                  align="center"
                  className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                >
                  {title}
                </Typography>
                <Typography
                  variant="muted"
                  align="center"
                  className="text-sm text-muted-foreground sm:text-base"
                >
                  {subtitle}
                </Typography>
              </Flex>

              {children}
            </Box>
          </Flex>
        </Box>
      </Grid>
    </Box>
  );
}

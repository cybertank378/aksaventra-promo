"use client";

import { Building2, Menu, ShieldCheck, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";
import type { SiteContentBlock } from "@/modules/catalog/domain/entities/CatalogEntity";

const NAV_LINKS = [
  { href: "/", label: "Beranda", testId: "nav-link-home" },
  { href: "/fitur", label: "Fitur", testId: "nav-link-fitur" },
  { href: "/layanan", label: "Layanan", testId: "nav-link-layanan" },
  { href: "/harga", label: "Harga", testId: "nav-link-harga" },
] as const;

export interface PromotionNavbarProps {
  readonly brandBlock: SiteContentBlock | undefined;
  readonly heroBlock: SiteContentBlock | undefined;
  readonly onOpenInquiry: (topic?: string) => void;
}

export function PromotionNavbar({ brandBlock, heroBlock, onOpenInquiry }: PromotionNavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const brandTitle = brandBlock?.heading ?? "Aksaventra";
  const brandSubtitle = brandBlock?.badge ?? "Ekosistem Digital Sekolah";
  const ctaLabel = heroBlock?.primaryCtaLabel || "Jadwalkan Demo";

  return (
    <Box
      as="header"
      className="sticky top-0 z-40 border-b border-border/80 bg-card/85 backdrop-blur-md"
    >
      <Container size="xl">
        <Box className="flex h-16 items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
          <AppLink
            href="/"
            className="min-w-0 w-fit shrink text-foreground no-underline hover:text-primary-text md:justify-self-start"
          >
            <Flex align="center" gap="sm">
              <Flex
                align="center"
                justify="center"
                className="size-9 shrink-0 rounded-lg bg-primary text-primary-foreground shadow-xs"
              >
                <ShieldCheck className="size-5" aria-hidden="true" />
              </Flex>
              <Flex direction="col">
                <Typography
                  as="span"
                  variant="h4"
                  className="leading-none tracking-tight text-foreground"
                >
                  {brandTitle}
                </Typography>
                <Typography
                  as="span"
                  variant="caption"
                  className="hidden text-muted-foreground xl:inline"
                >
                  {brandSubtitle}
                </Typography>
              </Flex>
            </Flex>
          </AppLink>

          <Flex
            as="nav"
            aria-label="Navigasi utama"
            align="center"
            gap="xs"
            className="hidden justify-self-center md:flex"
          >
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <AppLink
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  data-testid={item.testId}
                  className={cn(
                    "rounded-lg px-3.5 py-2 text-sm font-medium no-underline transition-colors",
                    isActive
                      ? "bg-secondary font-semibold text-secondary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                </AppLink>
              );
            })}
          </Flex>

          <Flex align="center" gap="xs" className="shrink-0 justify-self-end">
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              asChild
              className="hidden md:inline-flex"
              data-testid="nav-portal-btn"
            >
              <AppLink
                href="/portal"
                className="text-foreground no-underline hover:text-foreground"
              >
                <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
                <Typography
                  as="span"
                  variant="caption"
                  className="hidden font-semibold text-foreground lg:inline"
                >
                  Portal Pelanggan
                </Typography>
                <Typography
                  as="span"
                  variant="caption"
                  className="font-semibold text-foreground lg:hidden"
                >
                  Portal
                </Typography>
              </AppLink>
            </Button>
            <Button
              size="sm"
              className="hidden sm:inline-flex"
              data-testid="nav-consult-btn"
              onClick={() => onOpenInquiry("Permintaan Demo Aplikasi Aksaventra")}
            >
              {ctaLabel}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="md:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-promotion-nav"
              data-testid="mobile-nav-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Menu className="size-4" aria-hidden="true" />
              )}
              <Typography as="span" variant="caption" className="font-semibold text-foreground">
                {mobileMenuOpen ? "Tutup" : "Menu"}
              </Typography>
            </Button>
          </Flex>
        </Box>

        {mobileMenuOpen ? (
          <Box
            as="nav"
            id="mobile-promotion-nav"
            aria-label="Navigasi seluler"
            className="pb-4 md:hidden"
          >
            <Separator className="mb-3" />
            <Flex direction="col" gap="xs">
              {NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <AppLink
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "min-h-11 rounded-lg px-3 py-2 text-sm font-medium no-underline",
                      isActive
                        ? "bg-secondary font-semibold text-secondary-foreground"
                        : "text-foreground hover:bg-muted",
                    )}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </AppLink>
                );
              })}
              <AppLink
                href="/portal"
                data-testid="mobile-nav-portal-link"
                className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-primary-text no-underline hover:bg-muted"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Building2 className="size-4" aria-hidden="true" />
                Portal Pelanggan
              </AppLink>
              <Box className="pt-2 sm:hidden">
                <Button
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenInquiry("Permintaan Demo Aplikasi Aksaventra");
                  }}
                >
                  {ctaLabel}
                </Button>
              </Box>
            </Flex>
          </Box>
        ) : null}
      </Container>
    </Box>
  );
}

export interface PromotionFooterProps {
  readonly footer: SiteContentBlock | undefined;
}

export function PromotionFooter({ footer }: PromotionFooterProps) {
  return (
    <Box
      as="footer"
      data-testid="promotion-footer"
      className="border-t border-border bg-background py-12 sm:py-14"
    >
      <Container size="xl">
        <Flex direction="col" gap="lg">
          <Flex direction="responsive" align="start" justify="between" gap="lg">
            <Flex direction="col" gap="xs" className="max-w-md">
              <Flex align="center" gap="sm">
                <Flex
                  align="center"
                  justify="center"
                  className="size-8 rounded-lg bg-primary text-primary-foreground"
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </Flex>
                <Typography variant="h4" className="tracking-tight text-foreground">
                  {footer?.heading ?? "Aksaventra"}
                </Typography>
              </Flex>
              {footer?.bodyRichText ? (
                <RichTextContent
                  content={footer.bodyRichText}
                  className="text-xs leading-relaxed text-muted-foreground"
                />
              ) : null}
            </Flex>

            <Flex align="center" gap="lg" wrap="wrap">
              <AppLink
                href="/"
                className="text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
              >
                Beranda
              </AppLink>
              <AppLink
                href="/fitur"
                className="text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
              >
                Fitur
              </AppLink>
              <AppLink
                href="/layanan"
                className="text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
              >
                Layanan
              </AppLink>
              <AppLink
                href="/harga"
                className="text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
              >
                Harga
              </AppLink>
              <AppLink
                href="/konsultasi"
                data-testid="footer-consultation-link"
                className="text-sm font-medium text-muted-foreground no-underline hover:text-foreground"
              >
                Konsultasi &amp; Demo
              </AppLink>
              <AppLink
                href="/portal"
                data-testid="footer-portal-link"
                className="text-sm font-semibold text-primary-text no-underline hover:text-foreground"
              >
                Portal Pelanggan
              </AppLink>
            </Flex>
          </Flex>

          <Separator />

          <Flex direction="responsive" align="center" justify="between" gap="sm">
            {footer?.highlights[0] ? (
              <Typography variant="caption" className="text-muted-foreground">
                {footer.highlights[0]}
              </Typography>
            ) : null}
            {footer?.highlights[1] ? (
              <Typography variant="caption" className="text-muted-foreground">
                {footer.highlights[1]}
              </Typography>
            ) : null}
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}

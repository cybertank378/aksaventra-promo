"use client";

import { Menu, ShieldCheck, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

const NAV_LINKS = [
  { href: "/", label: "Beranda", testId: "nav-link-home" },
  { href: "/fitur", label: "Fitur", testId: "nav-link-fitur" },
  { href: "/layanan", label: "Layanan", testId: "nav-link-layanan" },
  { href: "/harga", label: "Harga", testId: "nav-link-harga" },
] as const;

export function PromotionNavbar() {
  const pathname = usePathname();
  const { getSiteContent, openInquiryModal } = usePromotionContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const brandBlock = getSiteContent("site-footer");
  const heroBlock = getSiteContent("home-hero");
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
                  className="hidden text-muted-foreground sm:inline"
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
              size="sm"
              className="hidden sm:inline-flex"
              data-testid="nav-consult-btn"
              onClick={() => openInquiryModal("Permintaan Demo Aplikasi Aksaventra")}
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
              <Box className="pt-2 sm:hidden">
                <Button
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openInquiryModal("Permintaan Demo Aplikasi Aksaventra");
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

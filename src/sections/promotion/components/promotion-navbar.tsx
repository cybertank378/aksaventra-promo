"use client";

import { LayoutDashboard, Menu, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

const NAV_LINKS = [
  { href: "#produk", label: "Aplikasi" },
  { href: "#jasa", label: "Jasa Sekolah" },
  { href: "#harga", label: "Paket Harga" },
] as const;

export function PromotionNavbar() {
  const { openInquiryModal } = usePromotionContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <Box
      as="header"
      className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm"
    >
      <Container size="xl">
        <Flex align="center" justify="between" gap="sm" className="h-16">
          <AppLink href="/" className="text-foreground no-underline hover:text-primary">
            <Flex align="center" gap="sm">
              <Flex
                align="center"
                justify="center"
                className="size-9 rounded-lg bg-primary text-primary-foreground shadow-xs"
              >
                <ShieldCheck className="size-5" aria-hidden="true" />
              </Flex>
              <Flex direction="col">
                <Typography as="span" variant="h4" className="leading-none">
                  Aksaventra
                </Typography>
                <Typography as="span" variant="caption" className="hidden sm:inline">
                  Ekosistem Digital Sekolah
                </Typography>
              </Flex>
            </Flex>
          </AppLink>

          <Flex
            as="nav"
            aria-label="Navigasi utama"
            align="center"
            gap="lg"
            className="hidden md:flex"
          >
            {NAV_LINKS.map((item) => (
              <AppLink
                key={item.href}
                href={item.href}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                {item.label}
              </AppLink>
            ))}
          </Flex>

          <Flex align="center" gap="xs">
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <AppLink href="/cms" className="text-foreground no-underline hover:text-foreground">
                <LayoutDashboard className="size-4" aria-hidden="true" />
                <Typography as="span" variant="caption" className="font-semibold text-foreground">
                  Portal CMS
                </Typography>
              </AppLink>
            </Button>
            <Button
              size="sm"
              data-testid="nav-consult-btn"
              onClick={() => openInquiryModal("Permintaan Demo Aplikasi Aksaventra")}
            >
              Konsultasi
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
        </Flex>

        {mobileMenuOpen ? (
          <Box
            as="nav"
            id="mobile-promotion-nav"
            aria-label="Navigasi seluler"
            className="pb-4 md:hidden"
          >
            <Separator className="mb-3" />
            <Flex direction="col" gap="xs">
              {NAV_LINKS.map((item) => (
                <AppLink
                  key={item.href}
                  href={item.href}
                  className="min-h-11 rounded-lg px-3 py-2 text-sm font-medium text-foreground no-underline hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </AppLink>
              ))}
              <AppLink
                href="/cms"
                className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-primary no-underline hover:bg-secondary"
                onClick={() => setMobileMenuOpen(false)}
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Portal Admin CMS
              </AppLink>
            </Flex>
          </Box>
        ) : null}
      </Container>
    </Box>
  );
}

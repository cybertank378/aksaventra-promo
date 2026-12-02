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
  { href: "#produk", label: "Fitur" },
  { href: "#jasa", label: "Layanan" },
  { href: "#harga", label: "Harga" },
] as const;

export function PromotionNavbar() {
  const { openInquiryModal } = usePromotionContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <Box
      as="header"
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md"
    >
      <Container size="xl">
        <Flex align="center" justify="between" gap="sm" className="h-16">
          <AppLink href="/" className="shrink-0 text-slate-900 no-underline hover:text-indigo-600">
            <Flex align="center" gap="sm">
              <Flex
                align="center"
                justify="center"
                className="size-9 rounded-lg bg-indigo-600 text-white shadow-xs"
              >
                <ShieldCheck className="size-5" aria-hidden="true" />
              </Flex>
              <Flex direction="col">
                <Typography as="span" variant="h4" className="leading-none tracking-tight">
                  Aksaventra
                </Typography>
                <Typography as="span" variant="caption" className="hidden text-slate-600 sm:inline">
                  Ekosistem Digital Sekolah
                </Typography>
              </Flex>
            </Flex>
          </AppLink>

          <Flex
            as="nav"
            aria-label="Navigasi utama"
            align="center"
            gap="xs"
            className="hidden md:flex"
          >
            {NAV_LINKS.map((item) => (
              <AppLink
                key={item.href}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 no-underline hover:bg-slate-100 hover:text-slate-900"
              >
                {item.label}
              </AppLink>
            ))}
          </Flex>

          <Flex align="center" gap="xs">
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
              <AppLink href="/cms" className="text-slate-700 no-underline hover:text-slate-900">
                <LayoutDashboard className="size-4" aria-hidden="true" />
                <Typography as="span" variant="caption" className="font-semibold text-slate-700">
                  Portal CMS
                </Typography>
              </AppLink>
            </Button>
            <Button
              size="sm"
              className="hidden sm:inline-flex"
              data-testid="nav-consult-btn"
              onClick={() => openInquiryModal("Permintaan Demo Aplikasi Aksaventra")}
            >
              Jadwalkan Demo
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
              <Typography as="span" variant="caption" className="font-semibold text-slate-900">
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
            <Separator className="mb-3 bg-slate-200" />
            <Flex direction="col" gap="xs">
              {NAV_LINKS.map((item) => (
                <AppLink
                  key={item.href}
                  href={item.href}
                  className="min-h-11 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 no-underline hover:bg-slate-100 hover:text-slate-900"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </AppLink>
              ))}
              <AppLink
                href="/cms"
                className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 no-underline hover:bg-indigo-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Portal Admin CMS
              </AppLink>
              <Box className="pt-2 sm:hidden">
                <Button
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openInquiryModal("Permintaan Demo Aplikasi Aksaventra");
                  }}
                >
                  Jadwalkan Demo
                </Button>
              </Box>
            </Flex>
          </Box>
        ) : null}
      </Container>
    </Box>
  );
}

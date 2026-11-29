"use client";

import { LayoutDashboard, ShieldCheck } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { Typography } from "@/components/ui/typography";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

export function PromotionNavbar() {
  const { openInquiryModal } = usePromotionContext();

  return (
    <Box
      as="header"
      className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-sm"
    >
      <Container size="xl">
        <Flex align="center" justify="between" gap="md" className="h-16">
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
            <AppLink href="#produk" className="text-sm text-muted-foreground hover:text-foreground">
              Aplikasi
            </AppLink>
            <AppLink href="#jasa" className="text-sm text-muted-foreground hover:text-foreground">
              Jasa Sekolah
            </AppLink>
            <AppLink href="#harga" className="text-sm text-muted-foreground hover:text-foreground">
              Paket Harga
            </AppLink>
          </Flex>

          <Flex align="center" gap="sm">
            <Button variant="outline" size="sm" asChild>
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
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}

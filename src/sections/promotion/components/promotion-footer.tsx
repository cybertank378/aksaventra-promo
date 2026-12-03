"use client";

import { ShieldCheck } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

export function PromotionFooter() {
  const { getSiteContent } = usePromotionContext();
  const footer = getSiteContent("site-footer");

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

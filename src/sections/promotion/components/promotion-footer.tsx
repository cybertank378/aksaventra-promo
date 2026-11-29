"use client";

import { ShieldCheck } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";

export function PromotionFooter() {
  return (
    <Box
      as="footer"
      className="border-t border-border bg-surface-dark py-12 text-surface-dark-foreground"
    >
      <Container size="xl">
        <Flex direction="col" gap="lg">
          <Flex direction="responsive" align="start" justify="between" gap="lg">
            <Flex direction="col" gap="xs" className="max-w-md">
              <Flex align="center" gap="sm">
                <ShieldCheck className="size-5 text-indigo-300" aria-hidden="true" />
                <Typography variant="h4" tone="inverse">
                  Aksaventra
                </Typography>
              </Flex>
              <Typography variant="caption" tone="inverseMuted">
                Ekosistem aplikasi ujian berbasis komputer (CBT Proctoring), Portable Exam Engine
                offline-first, integrasi Moodle LMS, dan layanan implementasi IT pendidikan
                berstandar ISO/IEC 27001.
              </Typography>
            </Flex>

            <Flex align="center" gap="lg" wrap="wrap">
              <AppLink href="#produk" className="text-sm text-slate-300 hover:text-white">
                Aplikasi
              </AppLink>
              <AppLink href="#jasa" className="text-sm text-slate-300 hover:text-white">
                Jasa Sekolah
              </AppLink>
              <AppLink href="#harga" className="text-sm text-slate-300 hover:text-white">
                Paket Harga
              </AppLink>
              <AppLink href="/cms" className="text-sm text-indigo-300 hover:text-white">
                Portal Admin CMS
              </AppLink>
            </Flex>
          </Flex>

          <Separator className="bg-slate-800" />

          <Flex direction="responsive" align="center" justify="between" gap="sm">
            <Typography variant="caption" tone="inverseMuted">
              © 2026 Aksaventra EdTech. Seluruh hak cipta dilindungi.
            </Typography>
            <Typography variant="caption" tone="inverseMuted">
              Hexagonal Architecture · Single Source Atomic UI · ISO 27001 Aligned
            </Typography>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}

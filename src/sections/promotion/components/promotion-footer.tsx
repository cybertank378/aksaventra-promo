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
    <Box as="footer" className="bg-background py-12 sm:py-14">
      <Container size="xl">
        <Flex direction="col" gap="lg">
          <Flex direction="responsive" align="start" justify="between" gap="lg">
            <Flex direction="col" gap="xs" className="max-w-md">
              <Flex align="center" gap="sm">
                <Flex
                  align="center"
                  justify="center"
                  className="size-8 rounded-lg bg-indigo-600 text-white"
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </Flex>
                <Typography variant="h4" className="tracking-tight text-slate-900">
                  Aksaventra
                </Typography>
              </Flex>
              <Typography variant="caption" className="text-slate-600">
                Ekosistem ujian sekolah berbasis CBT Proctoring, Portable Exam Engine offline-first,
                integrasi Moodle LMS, dan layanan implementasi IT sekolah.
              </Typography>
            </Flex>

            <Flex align="center" gap="lg" wrap="wrap">
              <AppLink
                href="#produk"
                className="text-sm font-medium text-slate-600 no-underline hover:text-slate-900"
              >
                Fitur
              </AppLink>
              <AppLink
                href="#jasa"
                className="text-sm font-medium text-slate-600 no-underline hover:text-slate-900"
              >
                Layanan
              </AppLink>
              <AppLink
                href="#harga"
                className="text-sm font-medium text-slate-600 no-underline hover:text-slate-900"
              >
                Harga
              </AppLink>
              <AppLink
                href="/cms"
                className="text-sm font-semibold text-indigo-600 no-underline hover:text-indigo-700"
              >
                Portal CMS
              </AppLink>
            </Flex>
          </Flex>

          <Separator className="bg-slate-200" />

          <Flex direction="responsive" align="center" justify="between" gap="sm">
            <Typography variant="caption" className="text-slate-600">
              © 2026 Aksaventra EdTech. Seluruh hak cipta dilindungi.
            </Typography>
            <Typography variant="caption" className="text-slate-600">
              CBT Proctoring · Portable Exam Engine · LMS Sync
            </Typography>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}

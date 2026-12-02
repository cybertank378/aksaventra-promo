"use client";

import { ArrowRight, CheckCircle2, MonitorCheck, ShieldCheck, WifiOff } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppLink } from "@/components/ui/link";
import { Typography } from "@/components/ui/typography";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

const ARCHITECTURE_PILLARS = [
  {
    id: "concurrent-exam",
    tag: "Zero-Lag CBT",
    label: "Concurrent Exam Engine",
    detail: "Arsitektur klien ringan yang siap menampung ujian serentak di laboratorium sekolah",
    icon: MonitorCheck,
  },
  {
    id: "offline-first",
    tag: "Offline-First",
    label: "Portable LAN Engine",
    detail:
      "Tetap beroperasi penuh di jaringan lokal sekolah tanpa bergantung pada internet publik",
    icon: WifiOff,
  },
  {
    id: "proctoring-integrity",
    tag: "Proctoring",
    label: "Kontrol Integritas Ujian",
    detail: "Penguncian jendela ujian, catatan aktivitas pengawas, dan autosave jawaban berkala",
    icon: ShieldCheck,
  },
  {
    id: "lms-ready",
    tag: "Moodle Sync",
    label: "Integrasi LMS Sekolah",
    detail: "Sinkronisasi rombongan belajar, impor bank soal HOTS/AKM, dan rekap nilai otomatis",
    icon: CheckCircle2,
  },
] as const;

export function HeroAksaventraSection() {
  const { openInquiryModal } = usePromotionContext();

  return (
    <Box
      as="section"
      data-testid="hero-section"
      className="bg-surface-dark py-12 sm:py-16 lg:py-20"
    >
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="md" className="max-w-3xl">
            <Typography variant="h1" tone="inverse">
              Selenggarakan Ujian Sekolah Tanpa Lag, Aman, dan Siap Offline dengan Aksaventra
            </Typography>

            <Typography variant="lead" tone="inverseMuted">
              Satu ekosistem terpadu untuk Kepala Sekolah, Wakasek Kurikulum, dan Operator:
              Aksaventra CBT Proctoring, Portable Exam Engine berbasis LAN, integrasi Moodle LMS,
              hingga pendampingan teknis sekolah secara transparan.
            </Typography>

            <Flex align="center" gap="md" wrap="wrap" className="pt-2">
              <Button size="lg" asChild>
                <AppLink
                  href="#harga"
                  className="text-primary-foreground no-underline hover:text-primary-foreground"
                  data-testid="hero-pricing-cta"
                >
                  Lihat Paket Harga
                  <ArrowRight className="size-4" aria-hidden="true" />
                </AppLink>
              </Button>
              <Button
                variant="inverseOutline"
                size="lg"
                data-testid="hero-inquiry-cta"
                onClick={() => openInquiryModal("Konsultasi & Demo Aksaventra untuk Sekolah")}
              >
                Konsultasi Sekolah
              </Button>
            </Flex>
          </Flex>

          <Grid cols={4} gap="sm">
            {ARCHITECTURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Box
                  key={pillar.id}
                  className="rounded-xl border border-slate-700/80 bg-surface-dark-elevated p-5"
                >
                  <Flex direction="col" gap="xs">
                    <Flex align="center" justify="between" gap="sm">
                      <Typography variant="h4" tone="inverse" className="font-bold">
                        {pillar.tag}
                      </Typography>
                      <Icon className="size-5 text-indigo-300" aria-hidden="true" />
                    </Flex>
                    <Typography variant="body" tone="inverse" className="font-semibold">
                      {pillar.label}
                    </Typography>
                    <Typography variant="caption" tone="inverseMuted">
                      {pillar.detail}
                    </Typography>
                  </Flex>
                </Box>
              );
            })}
          </Grid>
        </Flex>
      </Container>
    </Box>
  );
}

"use client";

import { ArrowRight, CheckCircle2, ShieldCheck, WifiOff, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppLink } from "@/components/ui/link";
import { Typography } from "@/components/ui/typography";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

const HERO_METRICS = [
  {
    id: "concurrent-exam",
    value: "2.000+",
    label: "Zero Lag Concurrent Exam",
    detail: "Peserta ujian serentak stabil tanpa beban server berlebih",
    icon: Zap,
  },
  {
    id: "offline-first",
    value: "100% LAN",
    label: "Offline-First Engine",
    detail: "Tetap berjalan penuh di jaringan lokal tanpa internet",
    icon: WifiOff,
  },
  {
    id: "proctoring-integrity",
    value: "99,9%",
    label: "Integritas Asesmen",
    detail: "Anti-cheat browser, kunci layar, & autosave jawaban berkala",
    icon: ShieldCheck,
  },
  {
    id: "lms-ready",
    value: "< 15 mnt",
    label: "Integrasi Moodle LMS",
    detail: "Sinkronisasi kelas, soal HOTS/AKM, dan rekap nilai otomatis",
    icon: CheckCircle2,
  },
] as const;

export function HeroAksaventraSection() {
  const { openInquiryModal } = usePromotionContext();

  return (
    <Box as="section" data-testid="hero-section" className="bg-surface-dark py-14 sm:py-20">
      <Container size="xl">
        <Flex direction="col" gap="xl">
          <Flex direction="col" gap="md" className="max-w-3xl">
            <Flex align="center" gap="sm" wrap="wrap">
              <Badge variant="darkSubtle">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Ekosistem Ujian &amp; Digitalisasi Sekolah
              </Badge>
              <Badge variant="success">ISO 27001 Aligned Architecture</Badge>
            </Flex>

            <Typography variant="h1" tone="inverse">
              Selenggarakan Ujian Sekolah Tanpa Lag, Aman, dan Siap Offline dengan Aksaventra
            </Typography>

            <Typography variant="lead" tone="inverseMuted">
              Satu platform terpadu untuk Kepala Sekolah, Wakasek Kurikulum, dan Operator:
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
            {HERO_METRICS.map((metric) => {
              const Icon = metric.icon;
              return (
                <Box
                  key={metric.id}
                  className="rounded-xl border border-slate-700/80 bg-surface-dark-elevated p-5"
                >
                  <Flex direction="col" gap="xs">
                    <Flex align="center" justify="between" gap="sm">
                      <Typography variant="h3" tone="inverse" className="font-bold">
                        {metric.value}
                      </Typography>
                      <Icon className="size-5 text-indigo-300" aria-hidden="true" />
                    </Flex>
                    <Typography variant="body" tone="inverse" className="font-semibold">
                      {metric.label}
                    </Typography>
                    <Typography variant="caption" tone="inverseMuted">
                      {metric.detail}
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

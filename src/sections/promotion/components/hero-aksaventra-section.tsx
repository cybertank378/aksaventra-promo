"use client";

import { ArrowRight, CheckCircle2, MonitorCheck, ShieldCheck, WifiOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

const SYSTEM_CAPABILITIES = [
  {
    id: "zero-lag-concurrent",
    title: "Zero-Lag Concurrent Exam",
    tag: "500 Concurrent",
    detail:
      "Arsitektur server ringan yang stabil menampung ujian serentak di laboratorium komputer sekolah.",
    icon: MonitorCheck,
    iconBoxClass: "bg-indigo-50 text-indigo-600",
  },
  {
    id: "offline-first-portable",
    title: "Offline-First Portable Engine",
    tag: "Mode LAN",
    detail:
      "Tetap beroperasi penuh di jaringan lokal sekolah tanpa ketergantungan koneksi internet publik.",
    icon: WifiOff,
    iconBoxClass: "bg-indigo-50 text-indigo-600",
  },
  {
    id: "active-anti-cheat",
    title: "Active Anti-Cheat Guard",
    tag: "Lockdown",
    detail:
      "Penguncian jendela ujian, catatan aktivitas pengawas real-time, dan autosave jawaban berkala.",
    icon: ShieldCheck,
    iconBoxClass: "bg-emerald-50 text-emerald-600",
  },
] as const;

const DEPLOYMENT_ASSURANCES = [
  "Moodle CBT 500 Concurrent",
  "Cloud VPS & Mini PC Hybrid",
  "Transparan untuk Dana BOS & Komite",
] as const;

export function HeroAksaventraSection() {
  const { openInquiryModal } = usePromotionContext();

  return (
    <Box
      as="section"
      data-testid="hero-section"
      className="border-b border-slate-200 bg-background py-14 sm:py-20 lg:py-24"
    >
      <Container size="xl">
        <Grid className="grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <Flex direction="col" gap="lg" className="lg:col-span-7">
            <Flex direction="col" gap="md">
              <Badge
                variant="secondary"
                className="w-fit border-indigo-200 bg-indigo-50 text-indigo-800"
              >
                <ShieldCheck className="size-3.5 text-indigo-600" aria-hidden="true" />
                ISO/IEC 27001 Aligned
              </Badge>

              <Typography variant="h1" className="max-w-2xl tracking-tight text-slate-900">
                Ujian Sekolah Serentak, Aman, dan Siap Offline
              </Typography>

              <Typography variant="lead" className="max-w-xl text-slate-600">
                Ekosistem Aksaventra CBT Proctoring, Portable Exam Engine berbasis LAN, dan
                integrasi Moodle LMS untuk operasional asesmen sekolah yang stabil serta terukur.
              </Typography>
            </Flex>

            <Flex align="center" gap="sm" wrap="wrap">
              <Button
                size="lg"
                data-testid="hero-inquiry-cta"
                onClick={() => openInquiryModal("Konsultasi & Demo Aksaventra untuk Sekolah")}
              >
                Jadwalkan Demo Sekolah
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button variant="outline" size="lg" asChild>
                <AppLink
                  href="#harga"
                  className="text-slate-900 no-underline hover:text-slate-900"
                  data-testid="hero-pricing-cta"
                >
                  Lihat Paket Harga
                </AppLink>
              </Button>
            </Flex>

            <Flex align="center" gap="md" wrap="wrap" className="pt-2">
              {DEPLOYMENT_ASSURANCES.map((item) => (
                <Flex key={item} align="center" gap="xs">
                  <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />
                  <Typography as="span" variant="caption" className="font-medium text-slate-600">
                    {item}
                  </Typography>
                </Flex>
              ))}
            </Flex>
          </Flex>

          <Box className="lg:col-span-5">
            <Card className="rounded-2xl border-slate-200 bg-white p-6 shadow-xs sm:p-7">
              <Flex direction="col" gap="md">
                <Flex align="center" justify="between" gap="sm" wrap="wrap">
                  <Flex direction="col" gap="none">
                    <Typography variant="h4" className="tracking-tight text-slate-900">
                      Kesiapan Sistem Aksaventra
                    </Typography>
                    <Typography variant="caption" className="text-slate-600">
                      Spesifikasi inti arsitektur ujian sekolah
                    </Typography>
                  </Flex>
                  <Badge variant="success">Arsitektur Aktif</Badge>
                </Flex>

                <Separator className="bg-slate-200" />

                <Flex direction="col" gap="sm">
                  {SYSTEM_CAPABILITIES.map((metric) => {
                    const Icon = metric.icon;
                    return (
                      <Box
                        key={metric.id}
                        className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-4"
                      >
                        <Flex align="start" gap="sm">
                          <Flex
                            align="center"
                            justify="center"
                            className={`size-10 shrink-0 rounded-lg ${metric.iconBoxClass}`}
                          >
                            <Icon className="size-5" aria-hidden="true" />
                          </Flex>
                          <Flex direction="col" gap="xs" className="min-w-0 flex-1">
                            <Flex align="center" justify="between" gap="sm" wrap="wrap">
                              <Typography
                                as="span"
                                variant="body"
                                className="font-semibold tracking-tight text-slate-900"
                              >
                                {metric.title}
                              </Typography>
                              <Badge
                                variant="outline"
                                className="border-slate-200 bg-white text-slate-700"
                              >
                                {metric.tag}
                              </Badge>
                            </Flex>
                            <Typography variant="caption" className="text-slate-600">
                              {metric.detail}
                            </Typography>
                          </Flex>
                        </Flex>
                      </Box>
                    );
                  })}
                </Flex>
              </Flex>
            </Card>
          </Box>
        </Grid>
      </Container>
    </Box>
  );
}

"use client";

import { ArrowRight, BellRing, Building2, ClipboardCheck, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import { AppLink } from "@/components/ui/link";
import { Reveal } from "@/components/ui/reveal";
import { Typography } from "@/components/ui/typography";
import type { SubmitInquiryReceipt } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { InquiryRequestType } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import type { SubmitSchoolInquiryInput } from "@/modules/inquiry/infrastructure/validators/inquiry.validator";
import { PromotionHeroCard } from "@/sections/promotion/atoms/PromotionHeroCard";
import { PromotionFormView } from "@/sections/promotion/molecules/PromotionFormView";

const FOLLOW_UP_STEPS = [
  {
    icon: ClipboardCheck,
    title: "1. Tercatat Otomatis di Admin Inbox",
    description:
      "Permintaan langsung mendapatkan nomor referensi resmi (INQ-...) dan tersimpan di panel tindak lanjut admin.",
  },
  {
    icon: BellRing,
    title: "2. Notifikasi WhatsApp Otomatis ke Tim",
    description:
      "Sistem mengirim peringatan instan ke 2 nomor WhatsApp konsultan teknis dan kemitraan Aksaventra.",
  },
  {
    icon: ShieldCheck,
    title: "3. Simulasi Live & Penawaran RAB BOS",
    description:
      "Tim kami menghubungi sekolah maksimal 1×24 jam kerja untuk sesi demo CBT atau draf proposal pengadaan.",
  },
] as const;

export interface PromotionConsultationViewProps {
  readonly initialTopic?: string;
  readonly initialRequestType?: InquiryRequestType;
  readonly initialPlanOrService?: string;
  readonly planOptions: readonly string[];
  readonly onSubmitInquiry: (input: SubmitSchoolInquiryInput) => Promise<SubmitInquiryReceipt>;
}

export function PromotionConsultationView({
  initialTopic,
  initialRequestType = "DEMO",
  initialPlanOrService,
  planOptions,
  onSubmitInquiry,
}: PromotionConsultationViewProps) {
  return (
    <Box
      as="section"
      data-testid="promotion-consultation-section"
      className="bg-surface-secondary py-12 sm:py-16 lg:py-20"
    >
      <Container size="xl">
        <Grid className="grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="min-w-0 lg:col-span-5">
            <Flex direction="col" gap="lg">
              <Flex direction="col" gap="sm">
                <Badge variant="secondary" className="w-fit">
                  Konsultasi &amp; Jadwal Demo Resmi
                </Badge>
                <Typography variant="h1" className="tracking-tight text-foreground">
                  Jadwalkan Demo CBT atau Konsultasi Kerja Sama Sekolah
                </Typography>
                <Typography variant="muted" className="text-base leading-relaxed">
                  Lengkapi formulir di samping untuk mengajukan demo aplikasi Aksaventra, migrasi
                  bank soal, atau penyusunan proposal &amp; RAB dana BOS tanpa antre.
                </Typography>
              </Flex>

              <PromotionHeroCard
                imageSrc="/images/hero-cbt-ecosystem.jpg"
                imageAlt="Ilustrasi sesi konsultasi dan demo ekosistem ujian sekolah Aksaventra"
                footerLabel="Respon Konsultan Maks. 1×24 Jam Kerja"
                footerBadge="Tercatat & Notifikasi WA"
              />

              <Flex direction="col" gap="sm">
                {FOLLOW_UP_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <Card key={step.title} className="rounded-xl border-border bg-card shadow-none">
                      <CardContent className="p-4">
                        <Flex align="start" gap="sm">
                          <Flex
                            align="center"
                            justify="center"
                            className="mt-0.5 size-9 shrink-0 rounded-lg bg-secondary text-primary-text"
                          >
                            <Icon className="size-4" aria-hidden="true" />
                          </Flex>
                          <Flex direction="col" gap="xs" className="min-w-0">
                            <Typography variant="body" className="font-semibold text-foreground">
                              {step.title}
                            </Typography>
                            <Typography variant="caption" className="leading-relaxed">
                              {step.description}
                            </Typography>
                          </Flex>
                        </Flex>
                      </CardContent>
                    </Card>
                  );
                })}
              </Flex>

              <Card className="rounded-2xl border-border bg-card p-5 shadow-none">
                <Flex direction="col" gap="sm">
                  <Flex align="center" gap="xs">
                    <Building2 className="size-4 text-primary-text" aria-hidden="true" />
                    <Typography variant="body" className="font-semibold text-foreground">
                      Ingin Memantau Riwayat Pengajuan Sekolah?
                    </Typography>
                  </Flex>
                  <Typography variant="caption" className="leading-relaxed text-muted-foreground">
                    Gunakan Portal Pelanggan untuk melihat seluruh progres pengajuan Demo &amp;
                    Kerja Sama sekolah Anda secara real-time.
                  </Typography>
                  <Box className="pt-1">
                    <Button variant="outline" size="sm" asChild>
                      <AppLink
                        href="/portal/login"
                        className="text-foreground no-underline hover:text-foreground"
                      >
                        Masuk ke Portal Pelanggan
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </AppLink>
                    </Button>
                  </Box>
                </Flex>
              </Card>
            </Flex>
          </Reveal>

          <Reveal delayMs={75} className="min-w-0 lg:col-span-7">
            <PromotionFormView
              initialTopic={initialTopic}
              initialRequestType={initialRequestType}
              initialPlanOrService={initialPlanOrService}
              planOptions={planOptions}
              onSubmitInquiry={onSubmitInquiry}
            />
          </Reveal>
        </Grid>
      </Container>
    </Box>
  );
}

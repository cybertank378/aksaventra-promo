"use client";

import { ArrowLeft, Building2, CheckCircle2, ShieldCheck } from "lucide-react";
import { Box } from "@/components/ui/box";
import { Flex } from "@/components/ui/flex";
import { AppImage } from "@/components/ui/image";
import { AppLink } from "@/components/ui/link";
import { Typography } from "@/components/ui/typography";
import { AuthWatermarkEmblem } from "@/sections/auth/atoms/AuthBrandEmblem";

export type AuthAudience = "customer" | "admin";

export interface AuthHeroMeta {
  readonly pillLabel: string;
  readonly headlineLine1: string;
  readonly headlineLine2: string;
  readonly description: string;
  readonly footnote: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly highlights: readonly string[];
}

export const AUTH_HERO_META: Record<AuthAudience, AuthHeroMeta> = {
  customer: {
    pillLabel: "Portal Pelanggan Sekolah",
    headlineLine1: "Ujian sekolah serentak,",
    headlineLine2: "aman, dan siap offline.",
    description:
      "Jadwalkan simulasi live CBT Proctoring, ajukan proposal kerja sama dan RAB dana BOS, serta pantau progres implementasi sekolah Anda dalam satu portal terpadu.",
    footnote: "Enkripsi Argon2id · Isolasi Data Antar Sekolah",
    imageSrc: "/images/auth-portal-hero.jpg",
    imageAlt:
      "Ilustrasi ekosistem Portal Pelanggan Aksaventra dengan dashboard ujian CBT, Mini PC Hybrid, dan perangkat lab sekolah",
    highlights: ["Demo Live CBT", "Proposal & RAB BOS", "Pantau Progres Real-Time"],
  },
  admin: {
    pillLabel: "Admin Console · ISO/IEC 27001",
    headlineLine1: "Kendali terpusat ekosistem",
    headlineLine2: "katalog dan layanan Aksaventra.",
    description:
      "Kelola konten situs publik, modul aplikasi CBT, katalog jasa implementasi, paket lisensi sekolah, serta tindak lanjut inbox pengajuan secara terverifikasi di sisi server.",
    footnote: "Verifikasi HMAC-SHA256 · Proteksi CSRF Aktif",
    imageSrc: "/images/auth-admin-hero.jpg",
    imageAlt:
      "Ilustrasi keamanan Admin Console Aksaventra dengan brankas enkripsi, katalog layanan, dan proteksi sesi server",
    highlights: ["Manajemen Katalog & CMS", "Inbox Konsultasi Sekolah", "Audit Trail Terenkripsi"],
  },
};

export interface AuthHeroViewProps {
  readonly audience: AuthAudience;
}

export function AuthHeroView({ audience }: AuthHeroViewProps) {
  const copy = AUTH_HERO_META[audience];
  const AudienceIcon = audience === "admin" ? ShieldCheck : Building2;

  return (
    <Box className="relative hidden h-full min-h-[640px] overflow-hidden rounded-3xl bg-linear-to-br from-[#27246e] via-[#1c1f59] to-[#15133a] p-8 lg:flex xl:p-11">
      <Box
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-br from-indigo-900/50 via-[#181a4a]/65 to-[#121033]/95"
      />
      <Box
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-indigo-500/20 blur-3xl"
      />
      <AuthWatermarkEmblem />

      <Flex direction="col" justify="between" gap="lg" className="relative z-10 w-full text-white">
        <Flex direction="col" gap="md">
          <Flex align="center" justify="between" gap="sm" wrap="wrap">
            <Flex
              align="center"
              gap="xs"
              className="w-fit rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 backdrop-blur-md"
            >
              <AudienceIcon className="size-3.5 text-indigo-200" aria-hidden="true" />
              <Typography as="span" variant="caption" className="font-medium text-white">
                {copy.pillLabel}
              </Typography>
            </Flex>

            <AppLink
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 no-underline transition-colors hover:bg-white/15 hover:text-white"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Kembali ke Beranda
            </AppLink>
          </Flex>

          <Typography
            variant="h1"
            className="max-w-xl text-3xl leading-[1.1] font-bold tracking-[-1.2px] text-white xl:text-[2.75rem]"
          >
            {copy.headlineLine1}
            <Box as="span" className="block text-indigo-200">
              {copy.headlineLine2}
            </Box>
          </Typography>
        </Flex>

        <Flex direction="col" gap="md" className="my-auto py-2">
          <Box
            data-testid="auth-hero-illustration"
            className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#161540] shadow-2xl ring-1 ring-indigo-300/15"
          >
            <AppImage
              src={copy.imageSrc}
              alt={copy.imageAlt}
              width={1280}
              height={720}
              priority
              fetchPriority="high"
              className="aspect-video w-full object-cover"
            />
            <Box
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#15133a]/80 via-[#15133a]/20 to-transparent"
            />
          </Box>

          <Flex align="center" gap="xs" wrap="wrap">
            {copy.highlights.map((item) => (
              <Flex
                key={item}
                align="center"
                gap="xs"
                className="rounded-full border border-white/12 bg-white/8 px-3 py-1 backdrop-blur-sm"
              >
                <CheckCircle2 className="size-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                <Typography
                  as="span"
                  variant="caption"
                  className="text-xs font-medium text-white/90"
                >
                  {item}
                </Typography>
              </Flex>
            ))}
          </Flex>
        </Flex>

        <Flex justify="end">
          <Flex align="start" gap="md" className="max-w-md text-left">
            <Flex
              align="center"
              justify="center"
              className="size-12 shrink-0 rounded-full border border-white/15 bg-white/10 backdrop-blur-sm"
            >
              <ShieldCheck className="size-6 text-indigo-200" aria-hidden="true" />
            </Flex>
            <Flex direction="col" gap="xs">
              <Typography
                variant="body"
                className="text-xs leading-relaxed text-white/85 sm:text-sm"
              >
                {copy.description}
              </Typography>
              <Typography variant="caption" className="font-medium text-indigo-200/90">
                {copy.footnote}
              </Typography>
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Box>
  );
}

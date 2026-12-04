"use client";

import { ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Box } from "@/components/ui/box";
import { Flex } from "@/components/ui/flex";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";

const AKSAVENTRA_AUTH_QUOTES = [
  "Asesmen sekolah yang lancar dimulai dari infrastruktur ujian yang teruji sebelum hari-H.",
  "Cloud VPS terisolasi maupun Mini PC Local Hybrid, ujian tetap berjalan meski internet sekolah terputus.",
  "Transparansi RAB dan pendampingan teknis membantu sekolah fokus pada kualitas belajar siswa.",
  "Satu portal terpadu untuk menjadwalkan simulasi CBT dan memantau progres kerja sama sekolah.",
] as const;

export interface AuthBrandLogoProps {
  readonly compact?: boolean;
  readonly className?: string;
}

export function AuthBrandLogo({ compact = false, className }: AuthBrandLogoProps) {
  return (
    <Flex align="center" gap="sm" className={cn("w-fit", className)}>
      <Flex
        align="center"
        justify="center"
        className={cn(
          "shrink-0 rounded-2xl bg-primary text-primary-foreground shadow-md ring-4 ring-primary/15",
          compact ? "size-10 rounded-xl" : "size-12",
        )}
      >
        <ShieldCheck className={compact ? "size-5" : "size-6"} aria-hidden="true" />
      </Flex>
      <Flex direction="col" className="text-left">
        <Typography
          as="span"
          variant={compact ? "h4" : "h3"}
          className="leading-none tracking-tight text-foreground"
        >
          Aksaventra
        </Typography>
        <Typography as="span" variant="caption" className="mt-1 text-muted-foreground">
          Ekosistem Ujian &amp; Digitalisasi Sekolah
        </Typography>
      </Flex>
    </Flex>
  );
}

export function AuthWatermarkEmblem() {
  return (
    <Box
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-16 -left-12 opacity-[0.07] select-none"
    >
      <ShieldCheck className="size-80 text-white xl:size-96" strokeWidth={1.1} />
    </Box>
  );
}

export interface AuthRotatingQuoteProps {
  readonly quotes?: readonly string[];
}

export function AuthRotatingQuote({ quotes = AKSAVENTRA_AUTH_QUOTES }: AuthRotatingQuoteProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (quotes.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % quotes.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [quotes.length]);

  const currentQuote = quotes[activeIndex] ?? quotes[0] ?? "";

  return (
    <Flex align="center" gap="sm" className="min-w-0 flex-1">
      <Flex
        align="center"
        justify="center"
        className="size-7 shrink-0 rounded-full bg-white/15 text-white"
      >
        <Sparkles className="size-3.5" aria-hidden="true" />
      </Flex>
      <Typography
        as="span"
        variant="caption"
        className="min-w-0 leading-snug font-medium text-white/95"
      >
        {currentQuote}
      </Typography>
    </Flex>
  );
}

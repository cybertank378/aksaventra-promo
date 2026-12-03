"use client";

import { CalendarCheck, ClipboardList, Handshake, Presentation } from "lucide-react";
import { Flex } from "@/components/ui/flex";
import { Grid } from "@/components/ui/grid";
import type { CustomerInquirySummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import { PortalHeroCard, PortalQuickActionCard } from "@/sections/portal/atoms/PortalHeroCard";

export interface PortalHeroViewProps {
  readonly summary: CustomerInquirySummary;
  readonly onOpenDemo: () => void;
  readonly onOpenPartnership: () => void;
}

export function PortalHeroView({ summary, onOpenDemo, onOpenPartnership }: PortalHeroViewProps) {
  return (
    <Flex direction="col" gap="lg" className="min-w-0">
      <Grid cols={4} gap="sm">
        <PortalHeroCard
          label="Total Pengajuan"
          value={summary.total}
          caption="Seluruh tiket demo & kerja sama sekolah Anda"
          icon={ClipboardList}
        />
        <PortalHeroCard
          label="Pengajuan Demo"
          value={summary.demoCount}
          caption="Permintaan simulasi langsung CBT & LMS"
          icon={Presentation}
        />
        <PortalHeroCard
          label="Kerja Sama & RAB"
          value={summary.partnershipCount}
          caption="Proposal pengadaan paket & layanan sekolah"
          icon={Handshake}
        />
        <PortalHeroCard
          label="Terjadwal / Diproses"
          value={summary.activeCount}
          caption={`${summary.scheduledCount} sudah terjadwal, ${summary.closedCount} selesai`}
          icon={CalendarCheck}
        />
      </Grid>

      <Grid cols={2} gap="md">
        <PortalQuickActionCard
          badgeText="Sesi Simulasi Live 45 Menit"
          badgeVariant="secondary"
          title="Ajukan Demo Ekosistem Aksaventra"
          description="Uji coba alur CBT Proctoring, mode ujian offline LAN Mini PC Local Hybrid, dan dasbor pengawas bersama tim konsultan teknis kami."
          ctaLabel="Buka Form Pengajuan Demo"
          ctaVariant="default"
          icon={Presentation}
          iconClassName="text-primary-text"
          highlighted
          testId="portal-quick-demo-btn"
          onAction={onOpenDemo}
        />
        <PortalQuickActionCard
          badgeText="Penawaran Resmi & Draf RAB BOS"
          badgeVariant="success"
          title="Ajukan Kerja Sama & Pengadaan Sekolah"
          description="Pilih paket tahunan atau layanan instalasi, migrasi bank soal, dan pelatihan proktor untuk mendapatkan dokumen proposal serta jadwal implementasi."
          ctaLabel="Buka Form Kerja Sama & RAB"
          ctaVariant="outline"
          icon={Handshake}
          iconClassName="text-success-text"
          testId="portal-quick-partnership-btn"
          onAction={onOpenPartnership}
        />
      </Grid>
    </Flex>
  );
}

import type { Metadata } from "next";
import type { InquiryRequestType } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import { PromotionConsultationSection } from "@/sections/promotion/pages/PromotionConsultationSection";

export const metadata: Metadata = {
  title: "Jadwalkan Demo & Konsultasi Sekolah | Aksaventra",
  description:
    "Ajukan jadwal demo live CBT Proctoring, konsultasi instalasi Mini PC Local Hybrid, atau permintaan proposal & RAB dana BOS sekolah.",
};

interface ConsultationPageProps {
  readonly searchParams: Promise<{
    readonly topik?: string | string[];
    readonly jenis?: string | string[];
    readonly paket?: string | string[];
  }>;
}

function readSingleParam(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") {
    return value.trim() || undefined;
  }
  if (Array.isArray(value) && typeof value[0] === "string") {
    return value[0].trim() || undefined;
  }
  return undefined;
}

export default async function ConsultationPage({ searchParams }: ConsultationPageProps) {
  const resolvedParams = await searchParams;
  const rawType = readSingleParam(resolvedParams.jenis)?.toUpperCase();
  const initialRequestType: InquiryRequestType = rawType === "PARTNERSHIP" ? "PARTNERSHIP" : "DEMO";

  return (
    <PromotionConsultationSection
      initialTopic={readSingleParam(resolvedParams.topik)}
      initialRequestType={initialRequestType}
      initialPlanOrService={readSingleParam(resolvedParams.paket)}
    />
  );
}

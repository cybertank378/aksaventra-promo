"use client";

import { CheckCircle2, ClipboardList, Handshake, Presentation, Send } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Form } from "@/components/ui/form";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
import { Select, SelectOption } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import type { CustomerAccountPublicDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import {
  INQUIRY_REQUEST_TYPE_LABELS,
  type InquiryRequestType,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";
import type { CreateCustomerInquiryReceipt } from "@/modules/inquiry/infrastructure/http/InquiryHttpClient";
import {
  type SubmitCustomerPortalInquiryInput,
  submitCustomerPortalInquirySchema,
} from "@/modules/inquiry/infrastructure/validators/inquiry.validator";

const STUDENT_SCALE_OPTIONS = [
  "< 300 siswa",
  "300 – 600 siswa",
  "600 – 1.000 siswa",
  "> 1.000 siswa / Yayasan",
] as const;

const SCHEDULE_PRESETS: Record<InquiryRequestType, readonly string[]> = {
  DEMO: [
    "Minggu ini (Pagi 09.00 - 11.30 WIB)",
    "Minggu ini (Siang 13.00 - 15.30 WIB)",
    "Minggu depan (Hari Kerja)",
    "Menyesuaikan Jadwal Rapat Pimpinan Sekolah",
  ],
  PARTNERSHIP: [
    "Implementasi Bulan Ini (Prioritas Cepat)",
    "Persiapan PTS / PAS Semester Berjalan",
    "Pengadaan Tahun Ajaran Baru (Anggaran BOS / Yayasan)",
    "Kerja Sama Multi-Sekolah / Gugus Yayasan",
  ],
};

interface RequestFormState {
  schoolName: string;
  contactName: string;
  phone: string;
  studentCount: string;
  topic: string;
  selectedPlanOrService: string;
  preferredSchedule: string;
  notes: string;
}

type RequestFieldErrors = Partial<Record<keyof RequestFormState, string>>;

export interface PortalCatalogOptionItem {
  readonly id: string;
  readonly label: string;
  readonly kind: "PRICING" | "SERVICE";
}

export interface PortalCatalogOptions {
  readonly pricingOptions: readonly PortalCatalogOptionItem[];
  readonly serviceOptions: readonly PortalCatalogOptionItem[];
}

export interface PortalFormViewProps {
  readonly mode: InquiryRequestType;
  readonly customer: CustomerAccountPublicDTO;
  readonly catalogOptions: PortalCatalogOptions;
  readonly isSubmitting: boolean;
  readonly onSubmitRequest: (
    input: SubmitCustomerPortalInquiryInput,
  ) => Promise<CreateCustomerInquiryReceipt>;
  readonly onViewHistory: () => void;
}

export function PortalFormView({
  mode,
  customer,
  catalogOptions,
  isSubmitting,
  onSubmitRequest,
  onViewHistory,
}: PortalFormViewProps) {
  const planAndServiceChoices = useMemo(() => {
    const items: string[] = [];
    for (const plan of catalogOptions.pricingOptions) {
      items.push(plan.label);
    }
    for (const service of catalogOptions.serviceOptions) {
      items.push(service.label);
    }
    items.push("Konsultasi Paket Khusus / Multi-Sekolah Yayasan");
    return items;
  }, [catalogOptions.pricingOptions, catalogOptions.serviceOptions]);

  const defaultTopic =
    mode === "PARTNERSHIP"
      ? "Pengajuan Kerja Sama & Dokumen RAB Implementasi Sekolah"
      : "Permintaan Demo Live Ekosistem CBT Aksaventra";
  const defaultSchedule = SCHEDULE_PRESETS[mode][0] ?? "Minggu depan (Hari Kerja)";
  const defaultOption =
    planAndServiceChoices[0] ?? "Konsultasi Paket Khusus / Multi-Sekolah Yayasan";

  const [formState, setFormState] = useState<RequestFormState>({
    schoolName: customer.schoolName,
    contactName: customer.contactName,
    phone: customer.phone,
    studentCount: customer.studentCount || STUDENT_SCALE_OPTIONS[1],
    topic: defaultTopic,
    selectedPlanOrService: defaultOption,
    preferredSchedule: defaultSchedule,
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = useState<RequestFieldErrors>({});
  const [receipt, setReceipt] = useState<CreateCustomerInquiryReceipt | null>(null);

  useEffect(() => {
    setFormState({
      schoolName: customer.schoolName,
      contactName: customer.contactName,
      phone: customer.phone,
      studentCount: customer.studentCount || STUDENT_SCALE_OPTIONS[1],
      topic: defaultTopic,
      selectedPlanOrService: defaultOption,
      preferredSchedule: defaultSchedule,
      notes: "",
    });
    setFieldErrors({});
    setReceipt(null);
  }, [customer, defaultOption, defaultSchedule, defaultTopic]);

  const handleChange = (field: keyof RequestFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsed = submitCustomerPortalInquirySchema.safeParse({
      requestType: mode,
      schoolName: formState.schoolName,
      contactName: formState.contactName,
      phone: formState.phone,
      studentCount: formState.studentCount,
      topic: formState.topic,
      selectedPlanOrService: formState.selectedPlanOrService,
      preferredSchedule: formState.preferredSchedule,
      notes: formState.notes.trim().length > 0 ? formState.notes : undefined,
    });

    if (!parsed.success) {
      const nextErrors: RequestFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RequestFormState | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const created = await onSubmitRequest(parsed.data);
      setReceipt(created);
      setFormState((prev) => ({ ...prev, notes: "" }));
    } catch {
      // Feedback alert handled at section level
    }
  };

  const isPartnership = mode === "PARTNERSHIP";
  const ModeIcon = isPartnership ? Handshake : Presentation;

  return (
    <Card className="min-w-0 rounded-2xl border-border bg-card shadow-none lg:col-span-2">
      <CardHeader>
        <Flex align="center" justify="between" gap="sm" wrap="wrap">
          <Badge variant={isPartnership ? "success" : "secondary"}>
            <ModeIcon className="size-3.5" aria-hidden="true" />
            {INQUIRY_REQUEST_TYPE_LABELS[mode]}
          </Badge>
          <Typography variant="caption">Terhubung ke email {customer.email}</Typography>
        </Flex>
        <CardTitle className="pt-1 text-xl text-foreground">
          {isPartnership
            ? "Formulir Pengajuan Kerja Sama & RAB Sekolah"
            : "Formulir Pengajuan Demo Produk Aksaventra"}
        </CardTitle>
        <CardDescription>
          {isPartnership
            ? "Lengkapi paket layanan, estimasi waktu implementasi, dan kebutuhan dokumen penawaran agar tim kami dapat menyiapkan proposal resmi serta RAB BOS."
            : "Tentukan paket yang ingin disimulasikan beserta preferensi jadwal rapat agar konsultan teknis kami dapat menyiapkan ruang demo sekolah Anda."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {receipt ? (
          <Flex direction="col" gap="md">
            <Alert variant="success" data-testid="portal-request-receipt">
              <Flex align="start" gap="sm">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <Flex direction="col" gap="xs">
                  <AlertTitle>
                    {isPartnership
                      ? "Pengajuan Kerja Sama Berhasil Tercatat"
                      : "Pengajuan Demo Berhasil Tercatat"}
                  </AlertTitle>
                  <AlertDescription>
                    Nomor referensi tiket Anda:{" "}
                    <Typography variant="code" as="code">
                      {receipt.referenceId}
                    </Typography>
                    . Paket / layanan terpilih: {receipt.inquiry.selectedPlanOrService}. Jadwal
                    target: {receipt.inquiry.preferredSchedule}. Status dapat dipantau langsung di
                    menu Riwayat &amp; Status.
                  </AlertDescription>
                </Flex>
              </Flex>
            </Alert>

            <Flex align="center" gap="sm" wrap="wrap">
              <Button data-testid="portal-receipt-history-btn" onClick={onViewHistory}>
                <ClipboardList className="size-4" aria-hidden="true" />
                Lihat Status di Riwayat
              </Button>
              <Button variant="outline" onClick={() => setReceipt(null)}>
                Buat Pengajuan Baru
              </Button>
            </Flex>
          </Flex>
        ) : (
          <Form onSubmit={(event) => void handleSubmit(event)} noValidate>
            <Grid cols={2} gap="sm">
              <Input
                label="Nama Sekolah / Yayasan"
                required
                value={formState.schoolName}
                error={fieldErrors.schoolName}
                data-testid="portal-request-school"
                onChange={(event) => handleChange("schoolName", event.target.value)}
              />
              <Input
                label="Nama Narahubung & Jabatan"
                required
                value={formState.contactName}
                error={fieldErrors.contactName}
                data-testid="portal-request-contact"
                onChange={(event) => handleChange("contactName", event.target.value)}
              />
            </Grid>

            <Grid cols={2} gap="sm">
              <Input
                type="tel"
                label="Nomor WhatsApp Aktif"
                required
                value={formState.phone}
                error={fieldErrors.phone}
                data-testid="portal-request-phone"
                onChange={(event) => handleChange("phone", event.target.value)}
              />
              <Select
                label="Skala Jumlah Siswa"
                required
                value={formState.studentCount}
                error={fieldErrors.studentCount}
                data-testid="portal-request-students"
                onChange={(event) => handleChange("studentCount", event.target.value)}
              >
                {STUDENT_SCALE_OPTIONS.map((option) => (
                  <SelectOption key={option} value={option}>
                    {option}
                  </SelectOption>
                ))}
              </Select>
            </Grid>

            <Select
              label={
                isPartnership
                  ? "Paket Lisensi atau Layanan Kerja Sama yang Diminati"
                  : "Paket / Layanan yang Ingin Disimulasikan"
              }
              required
              value={formState.selectedPlanOrService}
              error={fieldErrors.selectedPlanOrService}
              data-testid="portal-request-plan"
              onChange={(event) => handleChange("selectedPlanOrService", event.target.value)}
            >
              {planAndServiceChoices.map((choice) => (
                <SelectOption key={choice} value={choice}>
                  {choice}
                </SelectOption>
              ))}
            </Select>

            <Grid cols={2} gap="sm">
              <Input
                label={isPartnership ? "Judul Pengajuan Kerja Sama" : "Topik Utama Sesi Demo"}
                required
                value={formState.topic}
                error={fieldErrors.topic}
                data-testid="portal-request-topic"
                onChange={(event) => handleChange("topic", event.target.value)}
              />
              <Select
                label={isPartnership ? "Target Waktu Implementasi" : "Preferensi Jadwal Demo"}
                required
                value={formState.preferredSchedule}
                error={fieldErrors.preferredSchedule}
                data-testid="portal-request-schedule"
                onChange={(event) => handleChange("preferredSchedule", event.target.value)}
              >
                {SCHEDULE_PRESETS[mode].map((preset) => (
                  <SelectOption key={preset} value={preset}>
                    {preset}
                  </SelectOption>
                ))}
              </Select>
            </Grid>

            <Textarea
              label={
                isPartnership
                  ? "Rincian Kebutuhan Pengadaan, Jumlah Lab, & Dokumen RAB (Opsional)"
                  : "Catatan Teknis & Fokus Pertanyaan Saat Demo (Opsional)"
              }
              placeholder={
                isPartnership
                  ? "Contoh: Membutuhkan penawaran paket tahunan untuk 4 lab komputer, migrasi 800 soal AKM, serta lampiran RAB BOS dan faktur pajak..."
                  : "Contoh: Ingin melihat skenario ujian serentak 400 siswa tanpa internet dan fitur kunci layar ujian..."
              }
              value={formState.notes}
              error={fieldErrors.notes}
              data-testid="portal-request-notes"
              onChange={(event) => handleChange("notes", event.target.value)}
            />

            <Flex align="center" justify="end" gap="sm" className="pt-2">
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                data-testid="portal-request-submit"
              >
                <Send className="size-4" aria-hidden="true" />
                {isSubmitting
                  ? "Mengirim Pengajuan..."
                  : isPartnership
                    ? "Kirim Pengajuan Kerja Sama & RAB"
                    : "Kirim Pengajuan Jadwal Demo"}
              </Button>
            </Flex>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}

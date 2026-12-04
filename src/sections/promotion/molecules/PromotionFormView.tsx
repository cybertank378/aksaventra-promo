"use client";

import { CalendarCheck, CheckCircle2, FileSpreadsheet, Send } from "lucide-react";
import * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flex } from "@/components/ui/flex";
import { Form } from "@/components/ui/form";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
import { AppLink } from "@/components/ui/link";
import { Select, SelectOption } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { getErrorMessage } from "@/core/utils/errorUtils";
import { cn } from "@/lib/cn";
import type { SubmitInquiryReceipt } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { InquiryRequestType } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import {
  type SubmitSchoolInquiryInput,
  submitSchoolInquirySchema,
} from "@/modules/inquiry/infrastructure/validators/inquiry.validator";

interface InquiryFormState {
  requestType: InquiryRequestType;
  schoolName: string;
  contactName: string;
  email: string;
  phone: string;
  studentCount: string;
  selectedPlanOrService: string;
  preferredSchedule: string;
  topic: string;
  notes: string;
}

type InquiryFieldErrors = Partial<Record<keyof InquiryFormState, string>>;

const STUDENT_COUNT_OPTIONS = [
  "< 300 siswa",
  "300 – 600 siswa",
  "600 – 1.000 siswa",
  "> 1.000 siswa / Yayasan",
] as const;

const DEFAULT_TOPIC_BY_TYPE: Record<InquiryRequestType, string> = {
  DEMO: "Permintaan Demo Live CBT Aksaventra",
  PARTNERSHIP: "Konsultasi Kerja Sama & Proposal RAB Sekolah",
};

export interface PromotionFormViewProps {
  readonly initialTopic?: string;
  readonly initialRequestType?: InquiryRequestType;
  readonly initialPlanOrService?: string;
  readonly planOptions: readonly string[];
  readonly onSubmitInquiry: (input: SubmitSchoolInquiryInput) => Promise<SubmitInquiryReceipt>;
}

export function PromotionFormView({
  initialTopic,
  initialRequestType = "DEMO",
  initialPlanOrService = "",
  planOptions,
  onSubmitInquiry,
}: PromotionFormViewProps) {
  const resolvedDefaultTopic = initialTopic?.trim() || DEFAULT_TOPIC_BY_TYPE[initialRequestType];

  const [formState, setFormState] = React.useState<InquiryFormState>({
    requestType: initialRequestType,
    schoolName: "",
    contactName: "",
    email: "",
    phone: "",
    studentCount: STUDENT_COUNT_OPTIONS[1],
    selectedPlanOrService: initialPlanOrService,
    preferredSchedule: "",
    topic: resolvedDefaultTopic,
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = React.useState<InquiryFieldErrors>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [receipt, setReceipt] = React.useState<SubmitInquiryReceipt | null>(null);

  React.useEffect(() => {
    setFormState((prev) => ({
      ...prev,
      requestType: initialRequestType,
      selectedPlanOrService: initialPlanOrService || prev.selectedPlanOrService,
      topic: initialTopic?.trim() || DEFAULT_TOPIC_BY_TYPE[initialRequestType],
    }));
  }, [initialPlanOrService, initialRequestType, initialTopic]);

  const handleFieldChange = <K extends keyof InquiryFormState>(
    field: K,
    value: InquiryFormState[K],
  ) => {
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

  const handleRequestTypeChange = (nextType: InquiryRequestType) => {
    setFormState((prev) => {
      const isDefaultTopic =
        prev.topic.trim().length === 0 ||
        prev.topic === DEFAULT_TOPIC_BY_TYPE.DEMO ||
        prev.topic === DEFAULT_TOPIC_BY_TYPE.PARTNERSHIP;
      return {
        ...prev,
        requestType: nextType,
        topic: isDefaultTopic ? DEFAULT_TOPIC_BY_TYPE[nextType] : prev.topic,
      };
    });
  };

  const handleResetAfterSuccess = () => {
    setReceipt(null);
    setSubmitError(null);
    setFieldErrors({});
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const payload = {
      requestType: formState.requestType,
      schoolName: formState.schoolName,
      contactName: formState.contactName,
      email: formState.email,
      phone: formState.phone,
      studentCount: formState.studentCount,
      topic: formState.topic,
      selectedPlanOrService:
        formState.selectedPlanOrService.trim().length > 0
          ? formState.selectedPlanOrService.trim()
          : undefined,
      preferredSchedule:
        formState.preferredSchedule.trim().length > 0
          ? formState.preferredSchedule.trim()
          : undefined,
      notes: formState.notes.trim().length > 0 ? formState.notes : undefined,
    };

    const parsed = submitSchoolInquirySchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: InquiryFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof InquiryFormState | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const createdReceipt = await onSubmitInquiry(parsed.data);
      setReceipt(createdReceipt);
      setFormState({
        requestType: formState.requestType,
        schoolName: "",
        contactName: "",
        email: "",
        phone: "",
        studentCount: STUDENT_COUNT_OPTIONS[1],
        selectedPlanOrService: "",
        preferredSchedule: "",
        topic: DEFAULT_TOPIC_BY_TYPE[formState.requestType],
        notes: "",
      });
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, "Permintaan gagal dikirim. Silakan periksa data Anda."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const uniquePlanOptions = React.useMemo(() => {
    const merged = new Set<string>(planOptions);
    if (formState.selectedPlanOrService.trim().length > 0) {
      merged.add(formState.selectedPlanOrService.trim());
    }
    return Array.from(merged);
  }, [formState.selectedPlanOrService, planOptions]);

  return (
    <Card
      className="min-w-0 rounded-2xl border-border bg-card shadow-sm"
      data-testid="school-inquiry-form"
    >
      <CardHeader className="p-6 pb-4 sm:p-8 sm:pb-4">
        <CardTitle className="text-xl tracking-tight sm:text-2xl">
          Formulir Permintaan Demo &amp; Konsultasi Sekolah
        </CardTitle>
        <CardDescription>
          Data Anda langsung masuk ke panel Admin Aksaventra dan meneruskan notifikasi otomatis ke
          tim konsultan WhatsApp kami agar segera ditindaklanjuti.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 pt-2 sm:p-8 sm:pt-2">
        {receipt ? (
          <Flex direction="col" gap="lg">
            <Alert variant="success" data-testid="inquiry-success-alert">
              <Flex align="start" gap="sm">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <Flex direction="col" gap="xs">
                  <AlertTitle>Permintaan Berhasil Tercatat di Admin Aksaventra</AlertTitle>
                  <AlertDescription>
                    Nomor referensi Anda:{" "}
                    <Typography variant="code" as="code">
                      {receipt.referenceId}
                    </Typography>
                    . Tim konsultan Aksaventra akan menghubungi sekolah Anda maksimal 1×24 jam kerja
                    untuk topik {receipt.topic}.
                  </AlertDescription>
                  {receipt.whatsappNotification?.configured &&
                  receipt.whatsappNotification.sentCount > 0 ? (
                    <Typography variant="caption" className="pt-1 font-medium text-foreground">
                      Notifikasi WhatsApp otomatis telah terkirim ke{" "}
                      {receipt.whatsappNotification.sentCount} dari{" "}
                      {receipt.whatsappNotification.totalTargets} nomor tim konsultan.
                    </Typography>
                  ) : null}
                </Flex>
              </Flex>
            </Alert>

            <Flex align="center" gap="sm" wrap="wrap">
              <Button onClick={handleResetAfterSuccess} data-testid="inquiry-new-request-btn">
                Kirim Permintaan Lain
              </Button>
              <Button variant="outline" asChild>
                <AppLink
                  href="/portal/login"
                  className="text-foreground no-underline hover:text-foreground"
                >
                  Pantau Progres di Portal Pelanggan
                </AppLink>
              </Button>
              <Button variant="ghost" asChild>
                <AppLink
                  href="/"
                  className="text-muted-foreground no-underline hover:text-foreground"
                >
                  Kembali ke Beranda
                </AppLink>
              </Button>
            </Flex>
          </Flex>
        ) : (
          <Form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-5">
            {submitError ? (
              <Alert variant="destructive">
                <AlertTitle>Gagal Mengirim Permintaan</AlertTitle>
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            ) : null}

            <Box className="space-y-2">
              <Typography variant="caption" className="block font-semibold text-foreground">
                Pilih Jenis Kebutuhan Sekolah
              </Typography>
              <Grid cols={2} gap="sm">
                <Button
                  type="button"
                  variant="outline"
                  aria-pressed={formState.requestType === "DEMO"}
                  data-testid="consultation-type-demo"
                  onClick={() => handleRequestTypeChange("DEMO")}
                  className={cn(
                    "h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left whitespace-normal",
                    formState.requestType === "DEMO"
                      ? "border-primary bg-secondary/70 text-foreground ring-1 ring-primary"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Flex align="center" gap="xs">
                    <CalendarCheck
                      className="size-4 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <Typography
                      as="span"
                      variant="caption"
                      className="font-semibold text-foreground"
                    >
                      Demo Live CBT
                    </Typography>
                  </Flex>
                  <Typography as="span" variant="caption" className="text-xs text-muted-foreground">
                    Simulasi sistem ujian &amp; Mini PC Hybrid
                  </Typography>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  aria-pressed={formState.requestType === "PARTNERSHIP"}
                  data-testid="consultation-type-partnership"
                  onClick={() => handleRequestTypeChange("PARTNERSHIP")}
                  className={cn(
                    "h-auto flex-col items-start gap-1 rounded-xl p-3.5 text-left whitespace-normal",
                    formState.requestType === "PARTNERSHIP"
                      ? "border-primary bg-secondary/70 text-foreground ring-1 ring-primary"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Flex align="center" gap="xs">
                    <FileSpreadsheet
                      className="size-4 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <Typography
                      as="span"
                      variant="caption"
                      className="font-semibold text-foreground"
                    >
                      Kerja Sama &amp; RAB
                    </Typography>
                  </Flex>
                  <Typography as="span" variant="caption" className="text-xs text-muted-foreground">
                    Penawaran resmi &amp; pengajuan dana BOS
                  </Typography>
                </Button>
              </Grid>
            </Box>

            <Separator />

            <Grid cols={2} gap="sm">
              <Input
                label="Nama Sekolah / Yayasan"
                required
                value={formState.schoolName}
                onChange={(event) => handleFieldChange("schoolName", event.target.value)}
                error={fieldErrors.schoolName}
                placeholder="Contoh: SMAN 1 Nusantara"
                data-testid="inquiry-school-input"
              />
              <Input
                label="Nama Narahubung & Jabatan"
                required
                value={formState.contactName}
                onChange={(event) => handleFieldChange("contactName", event.target.value)}
                error={fieldErrors.contactName}
                placeholder="Contoh: Ibu Rina (Wakasek Kurikulum)"
                data-testid="inquiry-contact-input"
              />
            </Grid>

            <Grid cols={2} gap="sm">
              <Input
                label="Email Resmi Sekolah"
                type="email"
                required
                value={formState.email}
                onChange={(event) => handleFieldChange("email", event.target.value)}
                error={fieldErrors.email}
                placeholder="operator@sekolah.sch.id"
                data-testid="inquiry-email-input"
              />
              <Input
                label="Nomor WhatsApp / Telepon"
                type="tel"
                required
                value={formState.phone}
                onChange={(event) => handleFieldChange("phone", event.target.value)}
                error={fieldErrors.phone}
                placeholder="+62 812-3456-7890"
                data-testid="inquiry-phone-input"
              />
            </Grid>

            <Grid cols={2} gap="sm">
              <Select
                label="Perkiraan Jumlah Siswa"
                required
                value={formState.studentCount}
                onChange={(event) => handleFieldChange("studentCount", event.target.value)}
                error={fieldErrors.studentCount}
                data-testid="inquiry-students-select"
              >
                {STUDENT_COUNT_OPTIONS.map((option) => (
                  <SelectOption key={option} value={option}>
                    {option}
                  </SelectOption>
                ))}
              </Select>

              <Select
                label="Paket / Layanan Diminati (Opsional)"
                value={formState.selectedPlanOrService}
                onChange={(event) => handleFieldChange("selectedPlanOrService", event.target.value)}
                error={fieldErrors.selectedPlanOrService}
                data-testid="inquiry-plan-select"
              >
                <SelectOption value="">Konsultasi Umum / Belum Menentukan</SelectOption>
                {uniquePlanOptions.map((option) => (
                  <SelectOption key={option} value={option}>
                    {option}
                  </SelectOption>
                ))}
              </Select>
            </Grid>

            <Grid cols={2} gap="sm">
              <Input
                label="Topik Kebutuhan / Paket"
                required
                value={formState.topic}
                onChange={(event) => handleFieldChange("topic", event.target.value)}
                error={fieldErrors.topic}
                data-testid="inquiry-topic-input"
              />
              <Input
                label="Preferensi Jadwal (Opsional)"
                value={formState.preferredSchedule}
                onChange={(event) => handleFieldChange("preferredSchedule", event.target.value)}
                error={fieldErrors.preferredSchedule}
                placeholder="Contoh: Kamis, 10.00 WIB via Zoom / On-Site"
                data-testid="inquiry-schedule-input"
              />
            </Grid>

            <Textarea
              label="Catatan Tambahan (Opsional)"
              value={formState.notes}
              onChange={(event) => handleFieldChange("notes", event.target.value)}
              error={fieldErrors.notes}
              placeholder="Ceritakan jadwal ujian terdekat, kondisi lab komputer, jumlah ruang ujian, atau kebutuhan integrasi LMS..."
              data-testid="inquiry-notes-input"
            />

            <Flex direction="responsive" align="center" justify="between" gap="sm" className="pt-2">
              <Typography variant="caption" className="text-muted-foreground">
                Tercatat otomatis di Admin Aksaventra &amp; diteruskan ke WhatsApp konsultan.
              </Typography>
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                data-testid="inquiry-submit-btn"
                className="w-full sm:w-auto"
              >
                <Send className="size-4" aria-hidden="true" />
                {isSubmitting
                  ? "Mengirim Permintaan..."
                  : formState.requestType === "PARTNERSHIP"
                    ? "Kirim Pengajuan Kerja Sama"
                    : "Kirim Permintaan Demo"}
              </Button>
            </Flex>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import { CheckCircle2, Send } from "lucide-react";
import * as React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Flex } from "@/components/ui/flex";
import { Form } from "@/components/ui/form";
import { Grid } from "@/components/ui/grid";
import { Input } from "@/components/ui/input";
import { Select, SelectOption } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Typography } from "@/components/ui/typography";
import { getErrorMessage } from "@/core/utils/errorUtils";
import { submitSchoolInquirySchema } from "@/modules/inquiry/application/schemas/inquiry-input-schema";
import type { SubmitInquiryReceipt } from "@/modules/inquiry/infrastructure/adapters/http-inquiry-adapter";
import { usePromotionContext } from "@/sections/promotion/context/promotion-context";

interface InquiryFormState {
  schoolName: string;
  contactName: string;
  email: string;
  phone: string;
  studentCount: string;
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

export function SchoolInquiryModal() {
  const { isInquiryModalOpen, inquiryTopic, closeInquiryModal, submitInquiry } =
    usePromotionContext();

  const [formState, setFormState] = React.useState<InquiryFormState>({
    schoolName: "",
    contactName: "",
    email: "",
    phone: "",
    studentCount: STUDENT_COUNT_OPTIONS[1],
    topic: inquiryTopic,
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = React.useState<InquiryFieldErrors>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [receipt, setReceipt] = React.useState<SubmitInquiryReceipt | null>(null);

  React.useEffect(() => {
    if (isInquiryModalOpen) {
      setFormState((prev) => ({ ...prev, topic: inquiryTopic }));
      setFieldErrors({});
      setSubmitError(null);
      setReceipt(null);
    }
  }, [inquiryTopic, isInquiryModalOpen]);

  const handleFieldChange = (field: keyof InquiryFormState, value: string) => {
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const payload = {
      schoolName: formState.schoolName,
      contactName: formState.contactName,
      email: formState.email,
      phone: formState.phone,
      studentCount: formState.studentCount,
      topic: formState.topic,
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
      const createdReceipt = await submitInquiry(parsed.data);
      setReceipt(createdReceipt);
      setFormState({
        schoolName: "",
        contactName: "",
        email: "",
        phone: "",
        studentCount: STUDENT_COUNT_OPTIONS[1],
        topic: inquiryTopic,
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

  return (
    <Dialog
      open={isInquiryModalOpen}
      onOpenChange={(open) => {
        if (!open) {
          closeInquiryModal();
        }
      }}
    >
      <DialogContent className="max-w-xl" data-testid="school-inquiry-modal">
        <DialogHeader>
          <DialogTitle>Konsultasi &amp; Permintaan Demo Sekolah</DialogTitle>
          <DialogDescription>
            Lengkapi informasi instansi Anda agar tim konsultan teknis Aksaventra dapat menyiapkan
            simulasi CBT dan estimasi penawaran terbaik.
          </DialogDescription>
        </DialogHeader>

        {receipt ? (
          <Flex direction="col" gap="md">
            <Alert variant="success" data-testid="inquiry-success-alert">
              <Flex align="start" gap="sm">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <Flex direction="col" gap="xs">
                  <AlertTitle>Permintaan Berhasil Diterima</AlertTitle>
                  <AlertDescription>
                    Nomor referensi Anda:{" "}
                    <Typography variant="code" as="code">
                      {receipt.referenceId}
                    </Typography>
                    . Tim Aksaventra akan menghubungi sekolah Anda maksimal 1×24 jam kerja untuk
                    topik {receipt.topic}.
                  </AlertDescription>
                </Flex>
              </Flex>
            </Alert>
            <DialogFooter>
              <Button onClick={closeInquiryModal}>Selesai</Button>
            </DialogFooter>
          </Flex>
        ) : (
          <Form onSubmit={(event) => void handleSubmit(event)} noValidate>
            {submitError ? (
              <Alert variant="destructive">
                <AlertTitle>Gagal Mengirim Permintaan</AlertTitle>
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            ) : null}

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
              <Input
                label="Topik Kebutuhan / Paket"
                required
                value={formState.topic}
                onChange={(event) => handleFieldChange("topic", event.target.value)}
                error={fieldErrors.topic}
                data-testid="inquiry-topic-input"
              />
            </Grid>

            <Textarea
              label="Catatan Tambahan (Opsional)"
              value={formState.notes}
              onChange={(event) => handleFieldChange("notes", event.target.value)}
              error={fieldErrors.notes}
              placeholder="Ceritakan jadwal ujian terdekat, kondisi lab komputer, atau kebutuhan integrasi LMS..."
              data-testid="inquiry-notes-input"
            />

            <DialogFooter>
              <Button variant="outline" onClick={closeInquiryModal} disabled={isSubmitting}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting} data-testid="inquiry-submit-btn">
                <Send className="size-4" aria-hidden="true" />
                {isSubmitting ? "Mengirim..." : "Kirim Permintaan Demo"}
              </Button>
            </DialogFooter>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}

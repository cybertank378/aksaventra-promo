"use client";

import { Building2, Eye, EyeOff, Lock, Mail, Phone, User, UserPlus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Flex } from "@/components/ui/flex";
import { Form } from "@/components/ui/form";
import { Grid } from "@/components/ui/grid";
import { Select, SelectOption } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import {
  type RegisterCustomerInput,
  registerCustomerSchema,
} from "@/modules/customer/infrastructure/validators/customer.validator";
import { AuthCheckbox } from "@/sections/auth/atoms/AuthCheckbox";
import { AuthTextField } from "@/sections/auth/atoms/AuthTextField";
import { AuthSplitShell } from "@/sections/auth/molecules/AuthSplitShell";
import { TermsConditionsModal } from "@/sections/auth/molecules/TermsConditionsModal";

const STUDENT_SCALE_OPTIONS = [
  "< 300 siswa",
  "300 – 600 siswa",
  "600 – 1.000 siswa",
  "> 1.000 siswa / Yayasan",
] as const;

interface RegisterFieldErrors {
  schoolName?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  studentCount?: string;
  password?: string;
  confirmPassword?: string;
  agree?: string;
}

export interface RegisterFormProps {
  readonly isSubmitting: boolean;
  readonly authError: string | null;
  readonly onClearError: () => void;
  readonly onSubmitRegistration: (input: RegisterCustomerInput) => Promise<boolean>;
  readonly onSwitchToLogin: () => void;
}

export function RegisterForm({
  isSubmitting,
  authError,
  onClearError,
  onSubmitRegistration,
  onSwitchToLogin,
}: RegisterFormProps) {
  const [schoolName, setSchoolName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [studentCount, setStudentCount] = useState<string>(STUDENT_SCALE_OPTIONS[1]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agree, setAgree] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [openTerms, setOpenTerms] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});

  const clearFieldError = (field: keyof RegisterFieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    onClearError();

    const parsed = registerCustomerSchema.safeParse({
      schoolName,
      contactName,
      email,
      phone,
      studentCount,
      password,
    });

    const nextErrors: RegisterFieldErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RegisterFieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Konfirmasi kata sandi tidak cocok.";
    }

    if (!agree) {
      nextErrors.agree = "Anda wajib menyetujui Syarat & Ketentuan Layanan Aksaventra.";
    }

    if (Object.keys(nextErrors).length > 0 || !parsed.success) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    const ok = await onSubmitRegistration(parsed.data);
    if (ok) {
      setPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <>
      <AuthSplitShell
        audience="customer"
        title="Buat Akun Sekolah"
        subtitle="Daftarkan instansi Anda untuk menjadwalkan demo dan kerja sama"
        rootTestId="portal-auth-view"
      >
        <Form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-3.5">
          {authError ? (
            <Alert variant="destructive" data-testid="portal-auth-error">
              <AlertTitle>Pendaftaran Gagal</AlertTitle>
              <AlertDescription>{authError}</AlertDescription>
            </Alert>
          ) : null}

          <AuthTextField
            name="schoolName"
            label="Nama Sekolah / Yayasan"
            placeholder="Contoh: SMAN 2 Harapan Bangsa"
            required
            value={schoolName}
            error={fieldErrors.schoolName}
            touched={submitted || Boolean(fieldErrors.schoolName)}
            leftIcon={Building2}
            data-testid="portal-register-school"
            onChangeAction={(nextValue) => {
              setSchoolName(nextValue);
              clearFieldError("schoolName");
            }}
          />

          <Grid cols={2} gap="sm">
            <AuthTextField
              name="contactName"
              label="Nama Narahubung"
              placeholder="Ibu Sari (Wakasek)"
              required
              value={contactName}
              error={fieldErrors.contactName}
              touched={submitted || Boolean(fieldErrors.contactName)}
              leftIcon={User}
              data-testid="portal-register-contact"
              onChangeAction={(nextValue) => {
                setContactName(nextValue);
                clearFieldError("contactName");
              }}
            />

            <AuthTextField
              type="tel"
              name="phone"
              label="Nomor WhatsApp"
              placeholder="+62 812-3456-7890"
              required
              value={phone}
              error={fieldErrors.phone}
              touched={submitted || Boolean(fieldErrors.phone)}
              leftIcon={Phone}
              data-testid="portal-register-phone"
              onChangeAction={(nextValue) => {
                setPhone(nextValue);
                clearFieldError("phone");
              }}
            />
          </Grid>

          <Grid cols={2} gap="sm">
            <AuthTextField
              type="email"
              name="regEmail"
              autoComplete="email"
              label="Email Sekolah"
              placeholder="operator@sekolah.sch.id"
              required
              value={email}
              error={fieldErrors.email}
              touched={submitted || Boolean(fieldErrors.email)}
              leftIcon={Mail}
              data-testid="portal-register-email"
              onChangeAction={(nextValue) => {
                setEmail(nextValue);
                clearFieldError("email");
              }}
            />

            <Select
              label="Jumlah Siswa"
              required
              value={studentCount}
              error={fieldErrors.studentCount}
              className="h-12 rounded-xl"
              data-testid="portal-register-students"
              onChange={(event) => {
                setStudentCount(event.target.value);
                clearFieldError("studentCount");
              }}
            >
              {STUDENT_SCALE_OPTIONS.map((option) => (
                <SelectOption key={option} value={option}>
                  {option}
                </SelectOption>
              ))}
            </Select>
          </Grid>

          <Grid cols={2} gap="sm">
            <AuthTextField
              type={showPassword ? "text" : "password"}
              name="regPassword"
              autoComplete="new-password"
              label="Kata Sandi"
              placeholder="Minimal 8 karakter"
              required
              value={password}
              error={fieldErrors.password}
              touched={submitted || Boolean(fieldErrors.password)}
              leftIcon={Lock}
              rightIcon={showPassword ? EyeOff : Eye}
              rightIconLabel={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              onRightIconClickAction={() => setShowPassword((prev) => !prev)}
              data-testid="portal-register-password"
              onChangeAction={(nextValue) => {
                setPassword(nextValue);
                clearFieldError("password");
              }}
            />

            <AuthTextField
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              autoComplete="new-password"
              label="Konfirmasi Sandi"
              placeholder="Ulangi kata sandi"
              required
              value={confirmPassword}
              error={fieldErrors.confirmPassword}
              touched={submitted || Boolean(fieldErrors.confirmPassword)}
              leftIcon={Lock}
              rightIcon={showConfirm ? EyeOff : Eye}
              rightIconLabel={
                showConfirm ? "Sembunyikan konfirmasi sandi" : "Tampilkan konfirmasi sandi"
              }
              onRightIconClickAction={() => setShowConfirm((prev) => !prev)}
              data-testid="portal-register-confirm-password"
              onChangeAction={(nextValue) => {
                setConfirmPassword(nextValue);
                clearFieldError("confirmPassword");
              }}
            />
          </Grid>

          <Box className="space-y-1.5 pt-1">
            <Flex align="center" justify="between" gap="xs" wrap="wrap">
              <AuthCheckbox
                checked={agree}
                disabled={isSubmitting}
                testId="portal-register-terms-checkbox"
                onChangeAction={(checked) => {
                  if (!checked) {
                    setAgree(false);
                    return;
                  }
                  setOpenTerms(true);
                }}
                label="Saya menyetujui Syarat & Ketentuan Layanan Aksaventra"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto px-1 py-0.5 text-xs font-medium text-primary-text hover:bg-transparent hover:underline"
                data-testid="portal-register-open-terms-btn"
                onClick={() => setOpenTerms(true)}
              >
                Baca ketentuan
              </Button>
            </Flex>
            {fieldErrors.agree ? (
              <Typography variant="caption" className="block font-medium text-destructive">
                {fieldErrors.agree}
              </Typography>
            ) : null}
          </Box>

          <Button
            type="submit"
            size="lg"
            className="w-full rounded-xl"
            disabled={isSubmitting}
            data-testid="portal-register-submit"
          >
            <UserPlus className="size-4" aria-hidden="true" />
            {isSubmitting ? "Mendaftarkan Akun Sekolah..." : "Daftar & Masuk Portal"}
          </Button>

          <Separator className="my-1" />

          <Flex align="center" justify="center" gap="xs" wrap="wrap">
            <Typography as="span" variant="caption" className="text-muted-foreground">
              Sudah memiliki akun sekolah?
            </Typography>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-auto px-1.5 py-0.5 text-xs font-semibold text-primary-text hover:bg-transparent hover:underline"
              data-testid="portal-auth-tab-login"
              onClick={onSwitchToLogin}
            >
              Masuk Akun
            </Button>
          </Flex>
        </Form>
      </AuthSplitShell>

      <TermsConditionsModal
        open={openTerms}
        onClose={() => setOpenTerms(false)}
        onAgree={() => {
          setAgree(true);
          setOpenTerms(false);
          clearFieldError("agree");
        }}
      />
    </>
  );
}

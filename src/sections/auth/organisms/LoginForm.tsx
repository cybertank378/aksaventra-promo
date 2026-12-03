"use client";

import { Eye, EyeOff, Lock, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { type FormEvent, useState } from "react";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Flex } from "@/components/ui/flex";
import { Form } from "@/components/ui/form";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { Typography } from "@/components/ui/typography";
import { loginCustomerSchema } from "@/modules/customer/infrastructure/validators/customer.validator";
import { AuthCheckbox } from "@/sections/auth/atoms/AuthCheckbox";
import { AuthTextField } from "@/sections/auth/atoms/AuthTextField";
import type { AuthAudience } from "@/sections/auth/molecules/AuthHeroView";
import { AuthSplitShell } from "@/sections/auth/molecules/AuthSplitShell";

const adminLoginSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email administrator yang valid."),
  password: z.string().min(8, "Kata sandi administrator minimal 8 karakter."),
});

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface LoginCredentialsPayload {
  readonly email: string;
  readonly password: string;
}

export interface LoginFormProps {
  readonly audience: AuthAudience;
  readonly isSubmitting: boolean;
  readonly authError: string | null;
  readonly onClearError: () => void;
  readonly onSubmitCredentials: (credentials: LoginCredentialsPayload) => Promise<boolean>;
  readonly onSwitchToRegister?: () => void;
}

export function LoginForm({
  audience,
  isSubmitting,
  authError,
  onClearError,
  onSubmitCredentials,
  onSwitchToRegister,
}: LoginFormProps) {
  const isAdmin = audience === "admin";
  const schema = isAdmin ? adminLoginSchema : loginCustomerSchema;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberSession, setRememberSession] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});

  const validateSingleField = (field: keyof LoginFieldErrors, value: string) => {
    const candidate = {
      email: field === "email" ? value : email,
      password: field === "password" ? value : password,
    };
    const parsed = schema.safeParse(candidate);
    if (parsed.success) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
      return;
    }
    const issue = parsed.error.issues.find((item) => item.path[0] === field);
    setFieldErrors((prev) => ({ ...prev, [field]: issue?.message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    onClearError();

    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: LoginFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "email" || key === "password") {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    const ok = await onSubmitCredentials(parsed.data);
    if (ok) {
      setPassword("");
    }
  };

  return (
    <AuthSplitShell
      audience={audience}
      title={isAdmin ? "Admin Console" : "Selamat Datang"}
      subtitle={
        isAdmin
          ? "Masuk dengan kredensial administrator Aksaventra terverifikasi"
          : "Masuk ke Portal Pelanggan Sekolah Aksaventra"
      }
      rootTestId={isAdmin ? "cms-login-view" : "portal-auth-view"}
    >
      <Form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-4">
        {authError ? (
          <Alert
            variant="destructive"
            data-testid={isAdmin ? "cms-login-error" : "portal-auth-error"}
          >
            <AlertTitle>Autentikasi Gagal</AlertTitle>
            <AlertDescription>{authError}</AlertDescription>
          </Alert>
        ) : null}

        <AuthTextField
          label={isAdmin ? "Email Administrator" : "Email Resmi Sekolah"}
          type="email"
          name="email"
          autoComplete="username"
          placeholder={isAdmin ? "admin@aksaventra.sch.id" : "kurikulum@sekolah.sch.id"}
          required
          value={email}
          error={fieldErrors.email}
          touched={submitted || Boolean(fieldErrors.email)}
          leftIcon={Mail}
          data-testid={isAdmin ? "cms-login-email" : "portal-login-email"}
          onChangeAction={(nextValue) => {
            setEmail(nextValue);
            if (authError) {
              onClearError();
            }
            if (fieldErrors.email) {
              validateSingleField("email", nextValue);
            }
          }}
          onBlurAction={() => {
            if (email.trim().length > 0) {
              validateSingleField("email", email);
            }
          }}
        />

        <AuthTextField
          label="Kata Sandi"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete="current-password"
          placeholder={isAdmin ? "Masukkan kata sandi administrator" : "Minimal 8 karakter"}
          required
          value={password}
          error={fieldErrors.password}
          touched={submitted || Boolean(fieldErrors.password)}
          leftIcon={Lock}
          rightIcon={showPassword ? EyeOff : Eye}
          rightIconLabel={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          onRightIconClickAction={() => setShowPassword((prev) => !prev)}
          data-testid={isAdmin ? "cms-login-password" : "portal-login-password"}
          onChangeAction={(nextValue) => {
            setPassword(nextValue);
            if (authError) {
              onClearError();
            }
            if (fieldErrors.password) {
              validateSingleField("password", nextValue);
            }
          }}
          onBlurAction={() => {
            if (password.length > 0) {
              validateSingleField("password", password);
            }
          }}
        />

        <Flex align="center" justify="between" gap="sm" wrap="wrap" className="pt-0.5">
          {isAdmin ? (
            <Flex align="center" gap="xs">
              <ShieldCheck className="size-4 text-primary-text" aria-hidden="true" />
              <Typography variant="caption" className="text-muted-foreground">
                Sesi HttpOnly HMAC-SHA256
              </Typography>
            </Flex>
          ) : (
            <AuthCheckbox
              label="Ingat sesi saya"
              checked={rememberSession}
              onChangeAction={setRememberSession}
              disabled={isSubmitting}
              testId="portal-login-remember"
            />
          )}

          <AppLink
            href={isAdmin ? "/" : "/harga"}
            className="text-xs font-medium text-primary-text no-underline hover:underline"
          >
            {isAdmin ? "Lihat Situs Publik" : "Lihat Paket & Harga"}
          </AppLink>
        </Flex>

        <Button
          type="submit"
          size="lg"
          className="mt-1 w-full rounded-xl"
          disabled={isSubmitting}
          data-testid={isAdmin ? "cms-login-submit" : "portal-login-submit"}
        >
          <LockKeyhole className="size-4" aria-hidden="true" />
          {isSubmitting
            ? "Memverifikasi Akun..."
            : isAdmin
              ? "Masuk ke Admin Console"
              : "Masuk ke Portal Pelanggan"}
        </Button>

        <Separator className="my-2" />

        {isAdmin ? (
          <Flex align="center" justify="between" gap="sm" wrap="wrap">
            <AppLink
              href="/portal/login"
              className="text-xs font-medium text-muted-foreground no-underline hover:text-foreground"
            >
              Portal Pelanggan Sekolah
            </AppLink>
            <Typography variant="caption" className="text-muted-foreground">
              Annex A.5.15 &amp; A.8.5
            </Typography>
          </Flex>
        ) : (
          <Flex direction="col" align="center" gap="xs">
            <Flex align="center" justify="center" gap="xs" wrap="wrap">
              <Typography as="span" variant="caption" className="text-muted-foreground">
                Belum memiliki akun sekolah?
              </Typography>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto px-1.5 py-0.5 text-xs font-semibold text-primary-text hover:bg-transparent hover:underline"
                data-testid="portal-auth-tab-register"
                onClick={onSwitchToRegister}
              >
                Daftar Sekolah Baru
              </Button>
            </Flex>

            <Flex align="center" justify="center" gap="md" wrap="wrap" className="pt-1">
              <AppLink
                href="/layanan"
                className="text-xs text-muted-foreground no-underline hover:text-foreground"
              >
                Jelajahi Layanan Sekolah
              </AppLink>
              <AppLink
                href="/fitur"
                className="text-xs text-muted-foreground no-underline hover:text-foreground"
              >
                Lihat Fitur CBT
              </AppLink>
            </Flex>
          </Flex>
        )}
      </Form>
    </AuthSplitShell>
  );
}

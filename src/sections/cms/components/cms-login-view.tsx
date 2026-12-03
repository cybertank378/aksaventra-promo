"use client";

import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Flex } from "@/components/ui/flex";
import { Form } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AppLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Typography } from "@/components/ui/typography";
import { getClientAuthService } from "@/core/auth/client-auth-service";
import { getErrorMessage } from "@/core/utils/errorUtils";

const cmsLoginSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email admin yang valid."),
  password: z.string().min(8, "Kata sandi admin minimal 8 karakter."),
});

interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface CmsLoginViewProps {
  readonly onLoginSuccess?: () => void;
  readonly redirectTo?: string;
}

export function CmsLoginView({ onLoginSuccess, redirectTo = "/admin" }: CmsLoginViewProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = (field: keyof LoginFieldErrors, value: string) => {
    const candidate = {
      email: field === "email" ? value : email,
      password: field === "password" ? value : password,
    };
    const parsed = cmsLoginSchema.safeParse(candidate);
    if (parsed.success) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
      return;
    }
    const issue = parsed.error.issues.find((item) => item.path[0] === field);
    setFieldErrors((prev) => ({ ...prev, [field]: issue?.message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = cmsLoginSchema.safeParse({ email, password });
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
    setAuthError(null);
    setIsSubmitting(true);

    try {
      const nextSession = await getClientAuthService().login({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (!nextSession.authenticated) {
        setAuthError("Autentikasi gagal. Periksa email dan kata sandi admin Anda.");
        return;
      }

      setPassword("");
      onLoginSuccess?.();
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setAuthError(
        getErrorMessage(error, "Gagal masuk ke Admin Console. Periksa email dan kata sandi Anda."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      as="main"
      className="relative flex min-h-screen w-full flex-col justify-center overflow-x-clip bg-surface-secondary py-12"
      data-testid="cms-login-view"
    >
      <Box className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle showLabel />
      </Box>
      <Container size="sm" className="max-w-md">
        <Flex direction="col" gap="lg">
          <Flex direction="col" align="center" gap="sm" className="text-center">
            <Flex
              align="center"
              justify="center"
              className="size-12 rounded-2xl bg-primary text-primary-foreground shadow-sm"
            >
              <ShieldCheck className="size-6" aria-hidden="true" />
            </Flex>
            <Badge variant="secondary">Server-Verified Admin Access</Badge>
            <Typography variant="h2" align="center" className="tracking-tight text-foreground">
              Aksaventra Admin Console
            </Typography>
            <Typography variant="muted" align="center" className="text-muted-foreground">
              Masuk untuk mengelola ekosistem aplikasi, katalog jasa sekolah, paket harga, dan inbox
              permintaan demo sekolah.
            </Typography>
          </Flex>

          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Autentikasi Administrator</CardTitle>
              <CardDescription>
                Sesi diverifikasi secara kriptografis di sisi server menggunakan cookie HttpOnly
                HMAC-SHA256, SameSite=Strict, dan proteksi CSRF otomatis.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form onSubmit={handleSubmit} noValidate>
                {authError ? (
                  <Alert variant="destructive" data-testid="cms-login-error">
                    <AlertTitle>Autentikasi Gagal</AlertTitle>
                    <AlertDescription>{authError}</AlertDescription>
                  </Alert>
                ) : null}

                <Input
                  type="email"
                  name="email"
                  autoComplete="username"
                  label="Email Administrator"
                  placeholder="admin@aksaventra.sch.id"
                  required
                  value={email}
                  error={fieldErrors.email}
                  data-testid="cms-login-email"
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setEmail(nextValue);
                    if (fieldErrors.email) {
                      validateField("email", nextValue);
                    }
                  }}
                  onBlur={() => validateField("email", email)}
                />

                <Input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  label="Kata Sandi"
                  placeholder="Masukkan kata sandi administrator"
                  required
                  value={password}
                  error={fieldErrors.password}
                  data-testid="cms-login-password"
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setPassword(nextValue);
                    if (fieldErrors.password) {
                      validateField("password", nextValue);
                    }
                  }}
                  onBlur={() => validateField("password", password)}
                />

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isSubmitting}
                  data-testid="cms-login-submit"
                >
                  <LockKeyhole className="size-4" aria-hidden="true" />
                  {isSubmitting ? "Memverifikasi Sesi..." : "Masuk ke Admin Console"}
                </Button>
              </Form>
            </CardContent>
            <Separator />
            <CardFooter className="justify-between pt-4">
              <AppLink href="/" className="text-xs text-muted-foreground hover:text-foreground">
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Kembali ke Landing Page
              </AppLink>
              <Typography variant="caption">Annex A.5.15 &amp; A.8.5</Typography>
            </CardFooter>
          </Card>
        </Flex>
      </Container>
    </Box>
  );
}

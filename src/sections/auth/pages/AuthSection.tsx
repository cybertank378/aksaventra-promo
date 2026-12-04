"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getClientAuthService } from "@/core/auth/client-auth-service";
import { getErrorMessage } from "@/core/utils/errorUtils";
import type { RegisterCustomerInput } from "@/modules/customer/infrastructure/validators/customer.validator";
import { useCustomerApi } from "@/modules/customer/presentation/hooks/useCustomerApi";
import { type LoginCredentialsPayload, LoginForm } from "@/sections/auth/organisms/LoginForm";
import { RegisterForm } from "@/sections/auth/organisms/RegisterForm";

export type AuthMode = "customer-login" | "customer-register" | "admin-login";

export interface AuthSectionProps {
  readonly mode: AuthMode;
  readonly redirectTo?: string;
  readonly onLoginSuccess?: () => void;
}

export function AuthSection({ mode, redirectTo, onLoginSuccess }: AuthSectionProps) {
  const router = useRouter();
  const customerApi = useCustomerApi();

  const [activeMode, setActiveMode] = useState<AuthMode>(mode);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setActiveMode(mode);
    setAuthError(null);
  }, [mode]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.scrollX !== 0) {
      window.scrollTo({ left: 0, top: window.scrollY, behavior: "instant" });
    }
  }, []);

  const defaultRedirect = activeMode === "admin-login" ? "/admin" : "/portal";
  const targetPath = redirectTo ?? defaultRedirect;

  const handleLogin = async (credentials: LoginCredentialsPayload): Promise<boolean> => {
    setAuthError(null);
    setIsSubmitting(true);
    try {
      if (activeMode === "admin-login") {
        const nextSession = await getClientAuthService().login(credentials);
        if (!nextSession.authenticated) {
          setAuthError("Autentikasi gagal. Periksa email dan kata sandi administrator Anda.");
          return false;
        }
      } else {
        const result = await customerApi.login(credentials);
        if (!result.authenticated) {
          setAuthError("Autentikasi gagal. Periksa email dan kata sandi akun sekolah Anda.");
          return false;
        }
      }

      onLoginSuccess?.();
      router.replace(targetPath);
      router.refresh();
      return true;
    } catch (error) {
      setAuthError(
        getErrorMessage(
          error,
          activeMode === "admin-login"
            ? "Gagal masuk ke Admin Console. Periksa email dan kata sandi Anda."
            : "Gagal masuk ke Portal Pelanggan. Periksa kredensial akun sekolah Anda.",
        ),
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (input: RegisterCustomerInput): Promise<boolean> => {
    setAuthError(null);
    setIsSubmitting(true);
    try {
      const result = await customerApi.register(input);
      if (!result.authenticated) {
        setAuthError("Pendaftaran tidak dapat diselesaikan. Silakan coba kembali.");
        return false;
      }

      onLoginSuccess?.();
      router.replace(targetPath);
      router.refresh();
      return true;
    } catch (error) {
      setAuthError(
        getErrorMessage(error, "Pendaftaran akun sekolah gagal diproses. Silakan periksa data."),
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (activeMode === "customer-register") {
    return (
      <RegisterForm
        isSubmitting={isSubmitting}
        authError={authError}
        onClearError={() => setAuthError(null)}
        onSubmitRegistration={handleRegister}
        onSwitchToLogin={() => {
          setAuthError(null);
          setActiveMode("customer-login");
        }}
      />
    );
  }

  return (
    <LoginForm
      audience={activeMode === "admin-login" ? "admin" : "customer"}
      isSubmitting={isSubmitting}
      authError={authError}
      onClearError={() => setAuthError(null)}
      onSubmitCredentials={handleLogin}
      onSwitchToRegister={
        activeMode === "customer-login"
          ? () => {
              setAuthError(null);
              setActiveMode("customer-register");
            }
          : undefined
      }
    />
  );
}

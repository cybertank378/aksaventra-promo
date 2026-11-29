import { getAppConfig } from "@/app/core/config/app-config";
import { getHttpClient } from "@/app/core/http/http-client";

export interface AuthSessionStatus {
  readonly authenticated: boolean;
  readonly role?: "CMS_ADMIN";
  readonly csrfConfigured?: boolean;
}

export interface LoginCredentials {
  readonly email: string;
  readonly password: string;
}

/**
 * Client-side authentication singleton service delegating all requests to HttpClient.
 * Relies exclusively on HttpOnly server cookies — never stores raw tokens or passwords in state.
 */
export class ClientAuthService {
  private static instance: ClientAuthService | null = null;

  private constructor() {}

  public static getInstance(): ClientAuthService {
    if (!ClientAuthService.instance) {
      ClientAuthService.instance = new ClientAuthService();
    }
    return ClientAuthService.instance;
  }

  public getSession(): Promise<AuthSessionStatus> {
    return getHttpClient().get<AuthSessionStatus>(getAppConfig().apiEndpoints.authSession, {
      fallbackErrorMessage: "Gagal memeriksa status sesi CMS.",
    });
  }

  public login(credentials: LoginCredentials): Promise<AuthSessionStatus> {
    return getHttpClient().post<AuthSessionStatus>(
      getAppConfig().apiEndpoints.authSession,
      credentials,
      {
        fallbackErrorMessage: "Gagal masuk ke CMS. Periksa email dan kata sandi Anda.",
      },
    );
  }

  public logout(): Promise<AuthSessionStatus> {
    return getHttpClient().delete<AuthSessionStatus>(
      getAppConfig().apiEndpoints.authSession,
      undefined,
      {
        fallbackErrorMessage: "Gagal keluar dari sesi CMS.",
      },
    );
  }
}

export function getClientAuthService(): ClientAuthService {
  return ClientAuthService.getInstance();
}

import { readRuntimeEnv } from "@/app/core/env";

export interface ApiEndpointsConfig {
  readonly authSession: string;
  readonly catalog: string;
  readonly inquiry: string;
}

export interface CookieNamesConfig {
  readonly cmsSession: string;
  readonly csrfToken: string;
}

export interface StorageKeysConfig {
  readonly catalog: string;
}

/**
 * Application-wide singleton configuration service.
 * Stores static app constants and delegates all environment reads to src/app/core/env.ts.
 */
export class AppConfigService {
  private static instance: AppConfigService | null = null;

  public readonly apiEndpoints: ApiEndpointsConfig = Object.freeze({
    authSession: "/api/auth/session",
    catalog: "/api/catalog",
    inquiry: "/api/inquiry",
  });

  public readonly cookies: CookieNamesConfig = Object.freeze({
    cmsSession: "aksaventra_cms_session",
    csrfToken: "aksaventra_csrf_token",
  });

  public readonly storageKeys: StorageKeysConfig = Object.freeze({
    catalog: "aksaventra.catalog.v1",
  });

  public readonly csrfHeaderName = "x-csrf-token";
  public readonly sessionTtlSeconds = 60 * 60 * 4;

  private constructor() {}

  public static getInstance(): AppConfigService {
    if (!AppConfigService.instance) {
      AppConfigService.instance = new AppConfigService();
    }
    return AppConfigService.instance;
  }

  public isProduction(): boolean {
    return readRuntimeEnv().nodeEnv === "production";
  }

  public isTest(): boolean {
    return readRuntimeEnv().nodeEnv === "test";
  }

  public getDatabaseUrl(): string | null {
    return readRuntimeEnv().databaseUrl;
  }

  public getCmsSessionSecret(): string | null {
    return readRuntimeEnv().sessionSecret;
  }

  public getCmsAdminEmail(): string | null {
    return readRuntimeEnv().cmsAdminEmail;
  }

  public getCmsAdminPasswordHash(): string | null {
    return readRuntimeEnv().cmsAdminPasswordHash;
  }
}

export function getAppConfig(): AppConfigService {
  return AppConfigService.getInstance();
}

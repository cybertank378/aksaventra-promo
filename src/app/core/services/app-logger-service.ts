import { getAppConfig } from "@/app/core/config/app-config";

export type AppLogLevel = "INFO" | "WARN" | "ERROR";

export interface StructuredLogPayload {
  readonly type: string;
  readonly [key: string]: string | number | boolean | undefined;
}

/**
 * ISO/IEC 27001 Annex A.8.15 structured JSON application logger singleton.
 * Emits non-PII structured records and stays quiet during automated test runs.
 */
export class AppLoggerService {
  private static instance: AppLoggerService | null = null;

  private constructor() {}

  public static getInstance(): AppLoggerService {
    if (!AppLoggerService.instance) {
      AppLoggerService.instance = new AppLoggerService();
    }
    return AppLoggerService.instance;
  }

  public info(payload: StructuredLogPayload): void {
    this.emit("INFO", payload);
  }

  public warn(payload: StructuredLogPayload): void {
    this.emit("WARN", payload);
  }

  public error(payload: StructuredLogPayload): void {
    this.emit("ERROR", payload);
  }

  private emit(level: AppLogLevel, payload: StructuredLogPayload): void {
    if (getAppConfig().isTest()) {
      return;
    }

    const serialized = JSON.stringify({
      level,
      timestamp: new Date().toISOString(),
      ...payload,
    });

    if (level === "ERROR") {
      console.error(serialized);
    } else if (level === "WARN") {
      console.warn(serialized);
    } else {
      console.info(serialized);
    }
  }
}

export function getAppLoggerService(): AppLoggerService {
  return AppLoggerService.getInstance();
}

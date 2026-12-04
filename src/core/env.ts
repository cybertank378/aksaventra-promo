import { z } from "zod";

export type DatabaseProvider = "postgresql" | "mariadb" | "mysql";

export interface WhatsAppNotificationConfig {
  readonly phoneNumberId: string | null;
  readonly accessToken: string | null;
  readonly templateName: string | null;
  readonly templateLanguage: string;
  readonly recipients: readonly string[];
}

function resolveDatabaseProvider(
  databaseUrl: string | undefined,
  explicitProvider: DatabaseProvider | undefined,
): DatabaseProvider {
  if (explicitProvider) {
    return explicitProvider;
  }
  const lowerUrl = (databaseUrl ?? "").toLowerCase();
  if (lowerUrl.startsWith("mysql:") || lowerUrl.startsWith("mariadb:")) {
    return "mariadb";
  }
  return "postgresql";
}

/**
 * Normalizes an Indonesian or international phone number into WhatsApp E.164 digits (without leading `+`).
 * Example: "+62 812-3456-7890" -> "6281234567890", "081234567890" -> "6281234567890".
 */
export function normalizeWhatsAppNumber(raw: string | undefined): string | null {
  const digitsOnly = (raw ?? "").replace(/[^0-9]/g, "");
  if (digitsOnly.length < 9 || digitsOnly.length > 16) {
    return null;
  }
  if (digitsOnly.startsWith("0")) {
    return `62${digitsOnly.slice(1)}`;
  }
  return digitsOnly;
}

export const envSchema = z
  .object({
    DATABASE_URL: z
      .string({ message: "DATABASE_URL is required" })
      .min(1, { message: "DATABASE_URL is required" }),
    DATABASE_PROVIDER: z.enum(["postgresql", "mariadb", "mysql"]).optional(),
    CBT_JWT_SECRET: z
      .string({ message: "CBT_JWT_SECRET is required" })
      .min(1, { message: "CBT_JWT_SECRET is required" }),
    CMS_SESSION_SECRET: z.string().min(32).optional(),
    CMS_ADMIN_EMAIL: z.string().email().optional(),
    CMS_ADMIN_PASSWORD_HASH: z.string().min(1).optional(),
    CMS_ADMIN_PASSWORD_HASH_B64: z.string().min(1).optional(),
    WHATSAPP_BUSINESS_PHONE_NUMBER_ID: z.string().optional(),
    WHATSAPP_BUSINESS_ACCESS_TOKEN: z.string().optional(),
    WHATSAPP_BUSINESS_TEMPLATE_NAME: z.string().optional(),
    WHATSAPP_BUSINESS_TEMPLATE_LANG: z.string().optional(),
    WHATSAPP_NOTIFY_NUMBER_1: z.string().optional(),
    WHATSAPP_NOTIFY_NUMBER_2: z.string().optional(),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  })
  .transform((data) => ({
    ...data,
    DATABASE_PROVIDER: resolveDatabaseProvider(data.DATABASE_URL, data.DATABASE_PROVIDER),
  }));

export type Env = z.infer<typeof envSchema>;

export interface RuntimeEnv {
  readonly nodeEnv: "development" | "test" | "production";
  readonly databaseUrl: string | null;
  readonly databaseProvider: DatabaseProvider;
  readonly sessionSecret: string | null;
  readonly cmsAdminEmail: string | null;
  readonly cmsAdminPasswordHash: string | null;
  readonly whatsapp: WhatsAppNotificationConfig;
}

const runtimeEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).catch("development"),
  DATABASE_URL: z.string().optional(),
  DATABASE_PROVIDER: z.enum(["postgresql", "mariadb", "mysql"]).optional(),
  CBT_JWT_SECRET: z.string().optional(),
  CMS_SESSION_SECRET: z.string().optional(),
  CMS_ADMIN_EMAIL: z.string().optional(),
  CMS_ADMIN_PASSWORD_HASH: z.string().optional(),
  CMS_ADMIN_PASSWORD_HASH_B64: z.string().optional(),
  WHATSAPP_BUSINESS_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_BUSINESS_ACCESS_TOKEN: z.string().optional(),
  WHATSAPP_BUSINESS_TEMPLATE_NAME: z.string().optional(),
  WHATSAPP_BUSINESS_TEMPLATE_LANG: z.string().optional(),
  WHATSAPP_NOTIFY_NUMBER_1: z.string().optional(),
  WHATSAPP_NOTIFY_NUMBER_2: z.string().optional(),
});

/**
 * Safely decodes Argon2id PHC hashes while protecting against @next/env dotenv-expand
 * stripping unescaped `$` tokens in .env files (supports raw PHC, escaped `\$`, or Base64).
 */
export function normalizeArgon2idHashEnv(rawValue: string | undefined): string | null {
  const trimmed = rawValue?.trim() ?? "";
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.startsWith("$argon2id$")) {
    return trimmed;
  }
  if (trimmed.startsWith("\\$argon2id\\$")) {
    return trimmed.replaceAll("\\$", "$");
  }
  try {
    const decoded = Buffer.from(trimmed, "base64").toString("utf8").trim();
    if (decoded.startsWith("$argon2id$")) {
      return decoded;
    }
  } catch {
    // Fall through to raw value so callers can reject invalid hashes cleanly.
  }
  return trimmed;
}

/**
 * Strict startup environment validator (throws on missing required production variables).
 */
export function validateEnv(input: Record<string, unknown> = process.env): Env {
  const parsed = envSchema.safeParse(input);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `[${issue.path.join(".")}]: ${issue.message}`)
      .join("; ");
    throw new Error(`Environment validation failed: ${issues}`);
  }

  return parsed.data;
}

/**
 * Single Source runtime environment reader for all core services.
 * Safely reads and normalizes environment values without crashing test or local in-memory mode.
 */
export function readRuntimeEnv(input: Record<string, unknown> = process.env): RuntimeEnv {
  const parsed = runtimeEnvSchema.parse(input);
  const rawDbUrl = parsed.DATABASE_URL?.trim();
  const databaseUrl =
    rawDbUrl && (rawDbUrl.startsWith("postgres://") || rawDbUrl.startsWith("postgresql://"))
      ? rawDbUrl
      : null;

  const rawSecret = parsed.CMS_SESSION_SECRET?.trim() || parsed.CBT_JWT_SECRET?.trim() || "";
  const sessionSecret = rawSecret.length >= 32 ? rawSecret : null;

  const rawEmail = parsed.CMS_ADMIN_EMAIL?.trim().toLowerCase() || "";
  const resolvedHash =
    normalizeArgon2idHashEnv(parsed.CMS_ADMIN_PASSWORD_HASH_B64) ??
    normalizeArgon2idHashEnv(parsed.CMS_ADMIN_PASSWORD_HASH);

  const uniqueRecipients = Array.from(
    new Set(
      [
        normalizeWhatsAppNumber(parsed.WHATSAPP_NOTIFY_NUMBER_1),
        normalizeWhatsAppNumber(parsed.WHATSAPP_NOTIFY_NUMBER_2),
      ].filter((num): num is string => num !== null),
    ),
  );

  const rawPhoneNumberId = parsed.WHATSAPP_BUSINESS_PHONE_NUMBER_ID?.trim() || "";
  const rawAccessToken = parsed.WHATSAPP_BUSINESS_ACCESS_TOKEN?.trim() || "";
  const rawTemplateName = parsed.WHATSAPP_BUSINESS_TEMPLATE_NAME?.trim() || "";
  const rawTemplateLang = parsed.WHATSAPP_BUSINESS_TEMPLATE_LANG?.trim() || "id";

  return Object.freeze({
    nodeEnv: parsed.NODE_ENV,
    databaseUrl,
    databaseProvider: resolveDatabaseProvider(rawDbUrl, parsed.DATABASE_PROVIDER),
    sessionSecret,
    cmsAdminEmail: rawEmail.length > 0 ? rawEmail : null,
    cmsAdminPasswordHash: resolvedHash,
    whatsapp: Object.freeze({
      phoneNumberId: rawPhoneNumberId.length > 0 ? rawPhoneNumberId : null,
      accessToken: rawAccessToken.length > 0 ? rawAccessToken : null,
      templateName: rawTemplateName.length > 0 ? rawTemplateName : null,
      templateLanguage: rawTemplateLang,
      recipients: Object.freeze(uniqueRecipients),
    }),
  });
}

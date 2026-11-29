import { z } from "zod";

export type DatabaseProvider = "postgresql" | "mariadb" | "mysql";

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
}

const runtimeEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).catch("development"),
  DATABASE_URL: z.string().optional(),
  DATABASE_PROVIDER: z.enum(["postgresql", "mariadb", "mysql"]).optional(),
  CBT_JWT_SECRET: z.string().optional(),
  CMS_SESSION_SECRET: z.string().optional(),
  CMS_ADMIN_EMAIL: z.string().optional(),
  CMS_ADMIN_PASSWORD_HASH: z.string().optional(),
});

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
  const rawHash = parsed.CMS_ADMIN_PASSWORD_HASH?.trim() || "";

  return Object.freeze({
    nodeEnv: parsed.NODE_ENV,
    databaseUrl,
    databaseProvider: resolveDatabaseProvider(rawDbUrl, parsed.DATABASE_PROVIDER),
    sessionSecret,
    cmsAdminEmail: rawEmail.length > 0 ? rawEmail : null,
    cmsAdminPasswordHash: rawHash.length > 0 ? rawHash : null,
  });
}

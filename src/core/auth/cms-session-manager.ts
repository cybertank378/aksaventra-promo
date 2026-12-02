import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import argon2 from "argon2";
import type { NextRequest, NextResponse } from "next/server";
import { getAppConfig } from "@/core/config/app-config";
import { getPrismaService } from "@/core/services/prisma-service";

const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
  raw: false,
} as const;

export interface CmsSessionPayload {
  readonly sub: string;
  readonly role: "CMS_ADMIN";
  readonly iat: number;
  readonly exp: number;
}

const SESSION_MANAGER_SYMBOL = Symbol.for("aksaventra.core.cms_session_manager");

interface GlobalWithSessionManager {
  [SESSION_MANAGER_SYMBOL]?: CmsSessionManager;
}

/**
 * ISO/IEC 27001 Annex A.5.15 / A.8.24 / A.8.31 singleton CMS session & Argon2id manager.
 */
export class CmsSessionManager {
  private ephemeralDevSecret: string | null = null;
  private devDemoHashPromise: Promise<string> | null = null;

  private constructor() {}

  public static getInstance(): CmsSessionManager {
    const globalState = globalThis as GlobalWithSessionManager;
    if (!globalState[SESSION_MANAGER_SYMBOL]) {
      globalState[SESSION_MANAGER_SYMBOL] = new CmsSessionManager();
    }
    return globalState[SESSION_MANAGER_SYMBOL];
  }

  public safeStringEqual(left: string, right: string): boolean {
    const leftBuf = Buffer.from(left, "utf8");
    const rightBuf = Buffer.from(right, "utf8");
    if (leftBuf.length !== rightBuf.length) {
      return false;
    }
    return timingSafeEqual(leftBuf, rightBuf);
  }

  public async hashPassword(plainPassword: string): Promise<string> {
    return argon2.hash(plainPassword, ARGON2_OPTIONS);
  }

  public async verifyPassword(plainPassword: string, storedHash: string): Promise<boolean> {
    if (!storedHash.startsWith("$argon2id$")) {
      return false;
    }
    try {
      return await argon2.verify(storedHash, plainPassword);
    } catch {
      return false;
    }
  }

  private getSessionSecret(): string | null {
    const config = getAppConfig();
    const configuredSecret = config.getCmsSessionSecret();
    if (configuredSecret) {
      return configuredSecret;
    }

    if (config.isProduction()) {
      return null;
    }

    if (!this.ephemeralDevSecret) {
      this.ephemeralDevSecret = randomBytes(32).toString("hex");
    }
    return this.ephemeralDevSecret;
  }

  private getLocalDevDemoHash(): Promise<string> {
    if (!this.devDemoHashPromise) {
      this.devDemoHashPromise = this.hashPassword("Aksaventra#2026");
    }
    return this.devDemoHashPromise;
  }

  public async verifyAdminCredentials(email: string, password: string): Promise<boolean> {
    const config = getAppConfig();
    const normalizedInputEmail = email.trim().toLowerCase();

    const prisma = getPrismaService().getClient();
    if (prisma) {
      try {
        const adminUser = await prisma.cmsAdminUserRecord.findUnique({
          where: { email: normalizedInputEmail },
          select: {
            passwordHash: true,
            role: true,
            isActive: true,
          },
        });
        if (adminUser?.isActive && adminUser.role === "CMS_ADMIN") {
          return this.verifyPassword(password, adminUser.passwordHash);
        }
        if (config.isProduction()) {
          return false;
        }
      } catch {
        if (config.isProduction()) {
          return false;
        }
      }
    }

    const configuredEmail = config.getCmsAdminEmail();
    const configuredHash = config.getCmsAdminPasswordHash();

    if (config.isProduction()) {
      if (!configuredEmail || !configuredHash) {
        return false;
      }
      if (!this.safeStringEqual(normalizedInputEmail, configuredEmail)) {
        return false;
      }
      return this.verifyPassword(password, configuredHash);
    }

    const expectedEmail = configuredEmail || "admin@aksaventra.sch.id";
    const expectedHash = configuredHash || (await this.getLocalDevDemoHash());

    if (!this.safeStringEqual(normalizedInputEmail, expectedEmail)) {
      return false;
    }
    return this.verifyPassword(password, expectedHash);
  }

  private signPayload(encodedPayload: string, secret: string): string {
    return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
  }

  public createSignedToken(subject = "cms-admin"): string | null {
    const secret = this.getSessionSecret();
    if (!secret) {
      return null;
    }

    const config = getAppConfig();
    const nowSeconds = Math.floor(Date.now() / 1000);
    const payload: CmsSessionPayload = {
      sub: subject,
      role: "CMS_ADMIN",
      iat: nowSeconds,
      exp: nowSeconds + config.sessionTtlSeconds,
    };

    const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const signature = this.signPayload(encodedPayload, secret);
    return `${encodedPayload}.${signature}`;
  }

  public verifySignedToken(token: string | undefined): CmsSessionPayload | null {
    if (!token) {
      return null;
    }

    const secret = this.getSessionSecret();
    if (!secret) {
      return null;
    }

    const segments = token.split(".");
    if (segments.length !== 2) {
      return null;
    }

    const [encodedPayload, providedSignature] = segments;
    if (!encodedPayload || !providedSignature) {
      return null;
    }

    const expectedSignature = this.signPayload(encodedPayload, secret);
    if (!this.safeStringEqual(providedSignature, expectedSignature)) {
      return null;
    }

    try {
      const decoded = JSON.parse(
        Buffer.from(encodedPayload, "base64url").toString("utf8"),
      ) as Partial<CmsSessionPayload>;

      if (
        typeof decoded.sub !== "string" ||
        decoded.role !== "CMS_ADMIN" ||
        typeof decoded.iat !== "number" ||
        typeof decoded.exp !== "number"
      ) {
        return null;
      }

      const nowSeconds = Math.floor(Date.now() / 1000);
      if (decoded.exp <= nowSeconds || decoded.iat > decoded.exp) {
        return null;
      }

      return {
        sub: decoded.sub,
        role: decoded.role,
        iat: decoded.iat,
        exp: decoded.exp,
      };
    } catch {
      return null;
    }
  }

  public verifySessionFromRequest(request: NextRequest): CmsSessionPayload | null {
    const cookieName = getAppConfig().cookies.cmsSession;
    const cookieValue = request.cookies.get(cookieName)?.value;
    return this.verifySignedToken(cookieValue);
  }

  public generateCsrfToken(): string {
    return randomBytes(32).toString("hex");
  }

  public attachSessionCookies(
    response: NextResponse,
    sessionToken: string,
    csrfToken: string,
  ): void {
    const config = getAppConfig();
    const isProd = config.isProduction();

    response.cookies.set(config.cookies.cmsSession, sessionToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge: config.sessionTtlSeconds,
    });

    response.cookies.set(config.cookies.csrfToken, csrfToken, {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge: config.sessionTtlSeconds,
    });
  }

  public clearSessionCookies(response: NextResponse): void {
    const config = getAppConfig();
    const isProd = config.isProduction();

    response.cookies.set(config.cookies.cmsSession, "", {
      httpOnly: true,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });

    response.cookies.set(config.cookies.csrfToken, "", {
      httpOnly: false,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
  }
}

export function getCmsSessionManager(): CmsSessionManager {
  return CmsSessionManager.getInstance();
}

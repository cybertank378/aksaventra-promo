import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import argon2 from "argon2";
import type { NextRequest, NextResponse } from "next/server";
import { getAppConfig } from "@/core/config/app-config";

const CUSTOMER_ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
  raw: false,
} as const;

const CUSTOMER_SIGNING_DOMAIN = "aksaventra-customer-v1";

export interface CustomerSessionPayload {
  readonly sub: string;
  readonly email: string;
  readonly role: "CUSTOMER";
  readonly iat: number;
  readonly exp: number;
}

const CUSTOMER_SESSION_MANAGER_SYMBOL = Symbol.for("aksaventra.core.customer_session_manager");

interface GlobalWithCustomerSessionManager {
  [CUSTOMER_SESSION_MANAGER_SYMBOL]?: CustomerSessionManager;
}

/**
 * ISO/IEC 27001 Annex A.5.15 / A.8.5 / A.8.24 dedicated customer session & Argon2id manager.
 * Strictly isolated from CMS_ADMIN sessions via separate cookie name, role claim, and HMAC domain prefix.
 */
export class CustomerSessionManager {
  private ephemeralDevSecret: string | null = null;

  private constructor() {}

  public static getInstance(): CustomerSessionManager {
    const globalState = globalThis as GlobalWithCustomerSessionManager;
    if (!globalState[CUSTOMER_SESSION_MANAGER_SYMBOL]) {
      globalState[CUSTOMER_SESSION_MANAGER_SYMBOL] = new CustomerSessionManager();
    }
    return globalState[CUSTOMER_SESSION_MANAGER_SYMBOL];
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
    return argon2.hash(plainPassword, CUSTOMER_ARGON2_OPTIONS);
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

  private signPayload(encodedPayload: string, secret: string): string {
    return createHmac("sha256", secret)
      .update(`${CUSTOMER_SIGNING_DOMAIN}.${encodedPayload}`)
      .digest("base64url");
  }

  public createSignedToken(customerId: string, email: string): string | null {
    const secret = this.getSessionSecret();
    if (!secret) {
      return null;
    }

    const config = getAppConfig();
    const nowSeconds = Math.floor(Date.now() / 1000);
    const payload: CustomerSessionPayload = {
      sub: customerId,
      email: email.trim().toLowerCase(),
      role: "CUSTOMER",
      iat: nowSeconds,
      exp: nowSeconds + config.sessionTtlSeconds,
    };

    const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const signature = this.signPayload(encodedPayload, secret);
    return `${encodedPayload}.${signature}`;
  }

  public verifySignedToken(token: string | undefined): CustomerSessionPayload | null {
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
      ) as Partial<CustomerSessionPayload>;

      if (
        typeof decoded.sub !== "string" ||
        decoded.sub.trim().length === 0 ||
        typeof decoded.email !== "string" ||
        decoded.email.trim().length === 0 ||
        decoded.role !== "CUSTOMER" ||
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
        email: decoded.email,
        role: decoded.role,
        iat: decoded.iat,
        exp: decoded.exp,
      };
    } catch {
      return null;
    }
  }

  public verifySessionFromRequest(request: NextRequest): CustomerSessionPayload | null {
    const cookieName = getAppConfig().cookies.customerSession;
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

    response.cookies.set(config.cookies.customerSession, sessionToken, {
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

  public clearSessionCookies(response: NextResponse, preserveCsrfCookie = false): void {
    const config = getAppConfig();
    const isProd = config.isProduction();

    response.cookies.set(config.cookies.customerSession, "", {
      httpOnly: true,
      secure: isProd,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });

    if (!preserveCsrfCookie) {
      response.cookies.set(config.cookies.csrfToken, "", {
        httpOnly: false,
        secure: isProd,
        sameSite: "strict",
        path: "/",
        maxAge: 0,
      });
    }
  }
}

export function getCustomerSessionManager(): CustomerSessionManager {
  return CustomerSessionManager.getInstance();
}

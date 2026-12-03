import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type * as React from "react";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";

export const metadata: Metadata = {
  title: "Admin Console | Aksaventra",
  description:
    "Panel administrasi terproteksi Aksaventra untuk pengelolaan katalog aplikasi, jasa sekolah, paket harga, dan inbox inquiry.",
  robots: {
    index: false,
    follow: false,
  },
};

interface PrivateLayoutProps {
  children: React.ReactNode;
}

/**
 * Server-side cryptographic HMAC-SHA256 route group gate (ISO/IEC 27001 Annex A.5.15 & A.8.5).
 * Every page inside src/app/(private)/ requires a valid signed CMS_ADMIN HttpOnly cookie.
 * Unauthenticated, tampered, or expired sessions are redirected to /login before any private UI renders.
 */
export default async function PrivateLayout({ children }: PrivateLayoutProps) {
  const cookieStore = await cookies();
  const sessionCookieName = getAppConfig().cookies.cmsSession;
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  const verifiedSession = getCmsSessionManager().verifySignedToken(sessionToken);

  if (verifiedSession?.role !== "CMS_ADMIN") {
    redirect("/login");
  }

  return children;
}

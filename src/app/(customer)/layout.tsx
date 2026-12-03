import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type * as React from "react";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { getAppConfig } from "@/core/config/app-config";

export const metadata: Metadata = {
  title: "Portal Pelanggan Sekolah | Aksaventra",
  description:
    "Panel pelanggan sekolah Aksaventra untuk pengajuan demo produk, kerja sama & penyusunan RAB BOS, serta pelacakan status tindak lanjut secara langsung.",
  robots: {
    index: false,
    follow: false,
  },
};

interface CustomerPrivateLayoutProps {
  readonly children: React.ReactNode;
}

/**
 * Server-side cryptographic HMAC-SHA256 route group gate for CUSTOMER sessions (ISO/IEC 27001 Annex A.5.15 & A.8.5).
 * Strictly isolated from CMS_ADMIN sessions: admin cookies cannot open /portal, and customer cookies cannot open /admin.
 */
export default async function CustomerPrivateLayout({ children }: CustomerPrivateLayoutProps) {
  const cookieStore = await cookies();
  const sessionCookieName = getAppConfig().cookies.customerSession;
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  const verifiedSession = getCustomerSessionManager().verifySignedToken(sessionToken);

  if (verifiedSession?.role !== "CUSTOMER") {
    redirect("/portal/login");
  }

  return children;
}

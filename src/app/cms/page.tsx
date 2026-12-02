import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { CmsDashboardSection } from "@/sections/cms/components/cms-dashboard-section";
import { CmsLoginView } from "@/sections/cms/components/cms-login-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CMS Admin | Aksaventra",
  description:
    "Panel pengelolaan konten produk Aksaventra, katalog jasa sekolah, skema paket harga, dan inbox inquiry sekolah.",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Server-side cryptographic HMAC-SHA256 session boundary (ISO/IEC 27001 Annex A.5.15 & A.8.5).
 * Without a valid signed CMS_ADMIN session cookie, the server renders ONLY <CmsLoginView />
 * and never hydrates or transmits protected CMS state, DRAFT catalog items, or SchoolInquiry PII.
 */
export default async function CmsAdminPage() {
  const cookieStore = await cookies();
  const sessionCookieName = getAppConfig().cookies.cmsSession;
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  const verifiedSession = getCmsSessionManager().verifySignedToken(sessionToken);

  if (verifiedSession?.role !== "CMS_ADMIN") {
    return <CmsLoginView />;
  }

  return (
    <CmsDashboardSection
      initialSession={{
        authenticated: true,
        role: verifiedSession.role,
      }}
    />
  );
}

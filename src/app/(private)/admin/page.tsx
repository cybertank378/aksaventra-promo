import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { CmsDashboardSection } from "@/sections/cms/components/cms-dashboard-section";

export const dynamic = "force-dynamic";

/**
 * Protected private admin workspace route (/admin).
 * Performs defense-in-depth HMAC-SHA256 verification alongside src/app/(private)/layout.tsx.
 */
export default async function PrivateAdminPage() {
  const cookieStore = await cookies();
  const sessionCookieName = getAppConfig().cookies.cmsSession;
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  const verifiedSession = getCmsSessionManager().verifySignedToken(sessionToken);

  if (verifiedSession?.role !== "CMS_ADMIN") {
    redirect("/login");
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

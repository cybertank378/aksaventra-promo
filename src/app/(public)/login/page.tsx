import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCmsSessionManager } from "@/core/auth/cms-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { AuthSection } from "@/sections/auth/pages/AuthSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Admin | Aksaventra",
  description: "Halaman autentikasi administrator Aksaventra dengan verifikasi sesi sisi server.",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Public login entry point for private admin workspace.
 * Redirects already authenticated CMS_ADMIN sessions directly to /admin.
 */
export default async function PublicLoginPage() {
  const cookieStore = await cookies();
  const sessionCookieName = getAppConfig().cookies.cmsSession;
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  const verifiedSession = getCmsSessionManager().verifySignedToken(sessionToken);

  if (verifiedSession?.role === "CMS_ADMIN") {
    redirect("/admin");
  }

  return <AuthSection mode="admin-login" redirectTo="/admin" />;
}

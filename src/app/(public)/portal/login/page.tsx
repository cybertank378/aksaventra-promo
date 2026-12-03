import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { resolveCustomerRepository } from "@/modules/customer/infrastructure/repo/CustomerRepository";
import { AuthSection } from "@/sections/auth/pages/AuthSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk & Daftar Portal Pelanggan | Aksaventra",
  description:
    "Masuk atau daftarkan akun resmi sekolah untuk mengajukan demo produk, proposal kerja sama & RAB BOS, serta memantau progres tindak lanjut.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CustomerPortalLoginPage() {
  const cookieStore = await cookies();
  const sessionCookieName = getAppConfig().cookies.customerSession;
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  const verifiedSession = getCustomerSessionManager().verifySignedToken(sessionToken);

  if (verifiedSession?.role === "CUSTOMER") {
    const account = await resolveCustomerRepository().findById(verifiedSession.sub);
    if (account?.isActive) {
      redirect("/portal");
    }
  }

  return <AuthSection mode="customer-login" redirectTo="/portal" />;
}

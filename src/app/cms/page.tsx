import type { Metadata } from "next";
import { CmsDashboardSection } from "@/sections/cms/components/cms-dashboard-section";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CMS Admin — Aksaventra",
  description:
    "Panel pengelolaan konten produk Aksaventra, katalog jasa sekolah, skema paket harga, dan inbox inquiry sekolah.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CmsAdminPage() {
  return <CmsDashboardSection />;
}

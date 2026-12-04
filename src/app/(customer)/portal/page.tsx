import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCustomerSessionManager } from "@/core/auth/customer-session-manager";
import { getAppConfig } from "@/core/config/app-config";
import { GetPublicCatalogUseCase } from "@/modules/catalog/application/usecases/GetPublicCatalogUseCase";
import { resolveCatalogRepository } from "@/modules/catalog/infrastructure/repo/CatalogRepository";
import { toCustomerAccountPublicDTO } from "@/modules/customer/domain/mappers/CustomerMapper";
import { resolveCustomerRepository } from "@/modules/customer/infrastructure/repo/CustomerRepository";
import type { PortalCatalogOptions } from "@/sections/portal/molecules/PortalFormView";
import { PortalSection } from "@/sections/portal/pages/PortalSection";

export const dynamic = "force-dynamic";

/**
 * Protected Customer Portal workspace route (/portal).
 */
export default async function CustomerPortalPage() {
  const cookieStore = await cookies();
  const sessionCookieName = getAppConfig().cookies.customerSession;
  const sessionToken = cookieStore.get(sessionCookieName)?.value;
  const verifiedSession = getCustomerSessionManager().verifySignedToken(sessionToken);

  if (verifiedSession?.role !== "CUSTOMER") {
    redirect("/portal/login");
  }

  const account = await resolveCustomerRepository().findById(verifiedSession.sub);
  if (!account?.isActive) {
    redirect("/portal/login");
  }

  let catalogOptions: PortalCatalogOptions = {
    pricingOptions: [],
    serviceOptions: [],
  };

  try {
    const snapshot = await new GetPublicCatalogUseCase(resolveCatalogRepository()).execute();
    catalogOptions = {
      pricingOptions: snapshot.pricingPlans.map((plan) => ({
        id: plan.id,
        label: `Paket ${plan.name} (${plan.schoolTarget})`,
        kind: "PRICING",
      })),
      serviceOptions: snapshot.services.map((service) => ({
        id: service.id,
        label: `Layanan ${service.name}`,
        kind: "SERVICE",
      })),
    };
  } catch {
    catalogOptions = {
      pricingOptions: [],
      serviceOptions: [],
    };
  }

  return (
    <PortalSection
      initialCustomer={toCustomerAccountPublicDTO(account)}
      catalogOptions={catalogOptions}
    />
  );
}

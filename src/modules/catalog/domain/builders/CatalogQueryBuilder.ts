import type { CatalogSnapshot } from "@/modules/catalog/domain/entities/CatalogEntity";
import type { CatalogFilter } from "@/modules/catalog/domain/types/CatalogFilter";
import type {
  PublicationStatus,
  SchoolServiceCategory,
} from "@/modules/catalog/domain/value-objects/CatalogCode";

export class CatalogQueryBuilder {
  private filter: CatalogFilter = {};

  public withCategory(category: SchoolServiceCategory | undefined): this {
    this.filter = { ...this.filter, category };
    return this;
  }

  public withSearch(search: string | undefined): this {
    const normalized = search?.trim().toLowerCase();
    this.filter = {
      ...this.filter,
      search: normalized && normalized.length > 0 ? normalized : undefined,
    };
    return this;
  }

  public withStatus(status: PublicationStatus | undefined): this {
    this.filter = { ...this.filter, status };
    return this;
  }

  public build(): CatalogFilter {
    return Object.freeze({ ...this.filter });
  }

  public applyToSnapshot(snapshot: CatalogSnapshot): CatalogSnapshot {
    const active = this.build();
    const products = active.status
      ? snapshot.products.filter((item) => item.status === active.status)
      : snapshot.products;

    const services = snapshot.services.filter((service) => {
      if (active.status && service.status !== active.status) {
        return false;
      }
      if (active.category && service.category !== active.category) {
        return false;
      }
      if (active.search) {
        const haystack = `${service.name} ${service.shortDescription}`.toLowerCase();
        return haystack.includes(active.search);
      }
      return true;
    });

    const pricingPlans = active.status
      ? snapshot.pricingPlans.filter((plan) => plan.status === active.status)
      : snapshot.pricingPlans;

    return Object.freeze({
      products: Object.freeze(products),
      services: Object.freeze(services),
      pricingPlans: Object.freeze(pricingPlans),
      siteContents: snapshot.siteContents,
    });
  }
}

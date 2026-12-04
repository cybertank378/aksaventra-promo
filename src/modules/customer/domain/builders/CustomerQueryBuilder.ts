import type { CustomerAccount } from "@/modules/customer/domain/entities/CustomerEntity";
import type { CustomerFilter } from "@/modules/customer/domain/types/CustomerFilter";

export class CustomerQueryBuilder {
  private filter: CustomerFilter = {};

  public byEmail(email: string): this {
    this.filter = { ...this.filter, email: email.trim().toLowerCase() };
    return this;
  }

  public onlyActive(active = true): this {
    this.filter = { ...this.filter, isActive: active };
    return this;
  }

  public withSearch(query: string): this {
    const trimmed = query.trim().toLowerCase();
    this.filter = { ...this.filter, search: trimmed.length > 0 ? trimmed : undefined };
    return this;
  }

  public build(): CustomerFilter {
    return Object.freeze({ ...this.filter });
  }

  public apply(accounts: readonly CustomerAccount[]): readonly CustomerAccount[] {
    const activeFilter = this.build();
    return Object.freeze(
      accounts.filter((account) => {
        if (activeFilter.email && account.email.toLowerCase() !== activeFilter.email) {
          return false;
        }
        if (activeFilter.isActive !== undefined && account.isActive !== activeFilter.isActive) {
          return false;
        }
        if (activeFilter.search) {
          const haystack =
            `${account.schoolName} ${account.contactName} ${account.email}`.toLowerCase();
          if (!haystack.includes(activeFilter.search)) {
            return false;
          }
        }
        return true;
      }),
    );
  }
}

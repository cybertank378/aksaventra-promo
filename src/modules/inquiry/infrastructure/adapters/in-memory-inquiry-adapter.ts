import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import type { SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";
import { createInitialInquirySeed } from "@/modules/inquiry/infrastructure/seed/inquiry-seed-data";

export class InMemoryInquiryAdapter implements InquiryRepositoryPort {
  private readonly store: Map<string, SchoolInquiry>;

  constructor(initialItems: readonly SchoolInquiry[] = createInitialInquirySeed()) {
    this.store = new Map(initialItems.map((item) => [item.id, item]));
  }

  public async findAll(): Promise<readonly SchoolInquiry[]> {
    return Object.freeze(Array.from(this.store.values()));
  }

  public async findById(id: string): Promise<SchoolInquiry | null> {
    return this.store.get(id) ?? null;
  }

  public async save(inquiry: SchoolInquiry): Promise<SchoolInquiry> {
    this.store.set(inquiry.id, inquiry);
    return inquiry;
  }
}

const INQUIRY_REPO_SYMBOL = Symbol.for("aksaventra.inquiry.repository");

interface GlobalWithInquiryRepo {
  [INQUIRY_REPO_SYMBOL]?: InMemoryInquiryAdapter;
}

export function getServerInquiryRepository(): InMemoryInquiryAdapter {
  const globalContainer = globalThis as GlobalWithInquiryRepo;
  if (!globalContainer[INQUIRY_REPO_SYMBOL]) {
    globalContainer[INQUIRY_REPO_SYMBOL] = new InMemoryInquiryAdapter();
  }
  return globalContainer[INQUIRY_REPO_SYMBOL];
}

export function resetServerInquiryRepository(
  seed: readonly SchoolInquiry[] = createInitialInquirySeed(),
): InMemoryInquiryAdapter {
  const globalContainer = globalThis as GlobalWithInquiryRepo;
  const freshAdapter = new InMemoryInquiryAdapter(seed);
  globalContainer[INQUIRY_REPO_SYMBOL] = freshAdapter;
  return freshAdapter;
}

import { getAppConfig } from "@/core/config/app-config";
import { getAppLoggerService } from "@/core/services/app-logger-service";
import { getPrismaService } from "@/core/services/prisma-service";
import {
  type CustomerAccount,
  createCustomerAccount,
} from "@/modules/customer/domain/entities/CustomerEntity";
import type { CustomerRepositoryPort } from "@/modules/customer/domain/interfaces/CustomerInterfaces";

export interface PrismaCustomerRow {
  readonly id: string;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly passwordHash: string;
  readonly role: string;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CustomerPrismaClient {
  customerUserRecord: {
    findUnique(args: {
      where: { id: string } | { email: string };
    }): Promise<PrismaCustomerRow | null>;
    upsert(args: {
      where: { id: string };
      create: {
        id: string;
        schoolName: string;
        contactName: string;
        email: string;
        phone: string;
        studentCount: string;
        passwordHash: string;
        role: string;
        isActive: boolean;
      };
      update: {
        schoolName: string;
        contactName: string;
        phone: string;
        studentCount: string;
        isActive: boolean;
      };
    }): Promise<PrismaCustomerRow>;
  };
}

function mapCustomerRow(row: PrismaCustomerRow): CustomerAccount {
  return createCustomerAccount({
    id: row.id,
    schoolName: row.schoolName,
    contactName: row.contactName,
    email: row.email,
    phone: row.phone,
    studentCount: row.studentCount,
    passwordHash: row.passwordHash,
    role: row.role,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export class PrismaCustomerRepository implements CustomerRepositoryPort {
  constructor(private readonly prisma: CustomerPrismaClient) {}

  public async findById(id: string): Promise<CustomerAccount | null> {
    const row = await this.prisma.customerUserRecord.findUnique({
      where: { id: id.trim() },
    });
    return row ? mapCustomerRow(row) : null;
  }

  public async findByEmail(email: string): Promise<CustomerAccount | null> {
    const row = await this.prisma.customerUserRecord.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    return row ? mapCustomerRow(row) : null;
  }

  public async save(account: CustomerAccount): Promise<CustomerAccount> {
    const row = await this.prisma.customerUserRecord.upsert({
      where: { id: account.id },
      create: {
        id: account.id,
        schoolName: account.schoolName,
        contactName: account.contactName,
        email: account.email,
        phone: account.phone,
        studentCount: account.studentCount,
        passwordHash: account.passwordHash,
        role: account.role,
        isActive: account.isActive,
      },
      update: {
        schoolName: account.schoolName,
        contactName: account.contactName,
        phone: account.phone,
        studentCount: account.studentCount,
        isActive: account.isActive,
      },
    });
    return mapCustomerRow(row);
  }
}

export class InMemoryCustomerRepository implements CustomerRepositoryPort {
  private readonly storeById: Map<string, CustomerAccount>;
  private readonly idByEmail: Map<string, string>;

  constructor(initialAccounts: readonly CustomerAccount[] = []) {
    this.storeById = new Map();
    this.idByEmail = new Map();
    for (const account of initialAccounts) {
      this.storeById.set(account.id, account);
      this.idByEmail.set(account.email.toLowerCase(), account.id);
    }
  }

  public async findById(id: string): Promise<CustomerAccount | null> {
    return this.storeById.get(id.trim()) ?? null;
  }

  public async findByEmail(email: string): Promise<CustomerAccount | null> {
    const id = this.idByEmail.get(email.trim().toLowerCase());
    if (!id) {
      return null;
    }
    return this.storeById.get(id) ?? null;
  }

  public async save(account: CustomerAccount): Promise<CustomerAccount> {
    this.storeById.set(account.id, account);
    this.idByEmail.set(account.email.toLowerCase(), account.id);
    return account;
  }
}

const RETRY_INTERVAL_MS = 30_000;
const CUSTOMER_DEV_FALLBACK_SYMBOL = Symbol.for("aksaventra.customer.dev_fallback_state");

interface CustomerDevFallbackState {
  fallbackUntil: number;
  hasWarned: boolean;
}

interface GlobalWithCustomerFallbackState {
  [CUSTOMER_DEV_FALLBACK_SYMBOL]?: CustomerDevFallbackState;
}

function getFallbackState(): CustomerDevFallbackState {
  const globalContainer = globalThis as GlobalWithCustomerFallbackState;
  if (!globalContainer[CUSTOMER_DEV_FALLBACK_SYMBOL]) {
    globalContainer[CUSTOMER_DEV_FALLBACK_SYMBOL] = {
      fallbackUntil: 0,
      hasWarned: false,
    };
  }
  return globalContainer[CUSTOMER_DEV_FALLBACK_SYMBOL];
}

export class ResilientDevCustomerRepository implements CustomerRepositoryPort {
  constructor(
    private readonly primary: CustomerRepositoryPort,
    private readonly fallback: CustomerRepositoryPort,
    private readonly state: CustomerDevFallbackState = getFallbackState(),
  ) {}

  private async runWithFallback<T>(
    primaryOp: () => Promise<T>,
    fallbackOp: () => Promise<T>,
  ): Promise<T> {
    if (Date.now() < this.state.fallbackUntil) {
      return fallbackOp();
    }

    try {
      const result = await primaryOp();
      this.state.fallbackUntil = 0;
      return result;
    } catch {
      this.state.fallbackUntil = Date.now() + RETRY_INTERVAL_MS;
      if (!this.state.hasWarned) {
        this.state.hasWarned = true;
        getAppLoggerService().warn({
          type: "PRISMA_DEV_FALLBACK",
          module: "customer",
          message:
            "Tabel customer_users PostgreSQL lokal belum dimigrasi. Modul customer beralih sementara ke in-memory (mode development).",
        });
      }
      return fallbackOp();
    }
  }

  public findById(id: string): Promise<CustomerAccount | null> {
    return this.runWithFallback(
      () => this.primary.findById(id),
      () => this.fallback.findById(id),
    );
  }

  public findByEmail(email: string): Promise<CustomerAccount | null> {
    return this.runWithFallback(
      () => this.primary.findByEmail(email),
      () => this.fallback.findByEmail(email),
    );
  }

  public save(account: CustomerAccount): Promise<CustomerAccount> {
    return this.runWithFallback(
      () => this.primary.save(account),
      () => this.fallback.save(account),
    );
  }
}

const CUSTOMER_REPO_SYMBOL = Symbol.for("aksaventra.customer.repository");

interface GlobalWithCustomerRepo {
  [CUSTOMER_REPO_SYMBOL]?: InMemoryCustomerRepository;
}

export function getServerCustomerRepository(): InMemoryCustomerRepository {
  const globalContainer = globalThis as GlobalWithCustomerRepo;
  if (!globalContainer[CUSTOMER_REPO_SYMBOL]) {
    globalContainer[CUSTOMER_REPO_SYMBOL] = new InMemoryCustomerRepository();
  }
  return globalContainer[CUSTOMER_REPO_SYMBOL];
}

export function resetServerCustomerRepository(
  seed: readonly CustomerAccount[] = [],
): InMemoryCustomerRepository {
  const globalContainer = globalThis as GlobalWithCustomerRepo;
  const freshAdapter = new InMemoryCustomerRepository(seed);
  globalContainer[CUSTOMER_REPO_SYMBOL] = freshAdapter;
  return freshAdapter;
}

export function resolveCustomerRepository(): CustomerRepositoryPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    const prismaAdapter = new PrismaCustomerRepository(prisma);
    if (getAppConfig().isProduction()) {
      return prismaAdapter;
    }
    return new ResilientDevCustomerRepository(prismaAdapter, getServerCustomerRepository());
  }
  return getServerCustomerRepository();
}

import { getAppConfig } from "@/core/config/app-config";
import { getAppLoggerService } from "@/core/services/app-logger-service";
import { getPrismaService } from "@/core/services/prisma-service";
import {
  createSchoolInquiry,
  type SchoolInquiry,
} from "@/modules/inquiry/domain/entities/InquiryEntity";
import type {
  InquiryAuditEvent,
  InquiryAuditLoggerPort,
  InquiryRepositoryPort,
} from "@/modules/inquiry/domain/interfaces/InquiryInterfaces";
import type {
  InquiryRequestType,
  InquiryStatus,
} from "@/modules/inquiry/domain/value-objects/InquiryCode";

export function createInitialInquirySeed(): readonly SchoolInquiry[] {
  return Object.freeze([
    createSchoolInquiry({
      id: "INQ-SMAN4BDG",
      requestType: "DEMO",
      schoolName: "SMAN 4 Bandung",
      contactName: "Drs. Hendra Wijaya (Wakasek Kurikulum)",
      email: "kurikulum@sman4bandung.sch.id",
      phone: "+62 812-2345-6789",
      studentCount: "600 – 1.000 siswa",
      topic: "Demo Paket Sekolah Mandiri & Portable Exam Engine",
      selectedPlanOrService: "Paket Sekolah Mandiri (Mini PC Local Hybrid)",
      preferredSchedule: "Minggu depan, pukul 09.00 WIB",
      notes: "Rencana implementasi PAS ganjil berbasis jaringan lokal di 6 lab komputer.",
      status: "NEW",
      createdAt: "2026-04-02T07:30:00.000Z",
      updatedAt: "2026-04-02T07:30:00.000Z",
    }),
    createSchoolInquiry({
      id: "INQ-SMKTN02",
      requestType: "PARTNERSHIP",
      schoolName: "SMK Teknologi Nusantara",
      contactName: "Rina Kusuma, S.Kom (Operator CBT)",
      email: "operator@smkteknusantara.sch.id",
      phone: "+62 813-9876-5432",
      studentCount: "> 1.000 siswa",
      topic: "Kerja Sama Pengadaan & Setup Server Ujian Lokal/Cloud Sekolah",
      selectedPlanOrService: "Paket Enterprise Yayasan + Jasa Instalasi Server",
      preferredSchedule: "Target implementasi Semester Ganjil 2026/2027",
      notes: "Membutuhkan integrasi Moodle LMS dan pendampingan migrasi 1.200 butir soal AKM.",
      status: "DEMO_SCHEDULED",
      createdAt: "2026-04-01T14:15:00.000Z",
      updatedAt: "2026-04-02T09:00:00.000Z",
    }),
  ]);
}

export interface PrismaInquiryRow {
  readonly id: string;
  readonly requestType: InquiryRequestType;
  readonly schoolName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly studentCount: string;
  readonly topic: string;
  readonly selectedPlanOrService: string | null;
  readonly preferredSchedule: string | null;
  readonly notes: string | null;
  readonly status: InquiryStatus;
  readonly customerId: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface InquiryPrismaClient {
  schoolInquiryRecord: {
    findMany(args: {
      where?: {
        OR?: Array<{ customerId?: string } | { email?: string }>;
      };
      orderBy: { createdAt: "desc" };
    }): Promise<PrismaInquiryRow[]>;
    findUnique(args: { where: { id: string } }): Promise<PrismaInquiryRow | null>;
    upsert(args: {
      where: { id: string };
      create: {
        id: string;
        requestType: InquiryRequestType;
        schoolName: string;
        contactName: string;
        email: string;
        phone: string;
        studentCount: string;
        topic: string;
        selectedPlanOrService: string | null;
        preferredSchedule: string | null;
        notes: string | null;
        status: InquiryStatus;
        customerId: string | null;
      };
      update: {
        status: InquiryStatus;
        notes: string | null;
      };
    }): Promise<PrismaInquiryRow>;
  };
}

function mapInquiryRow(row: PrismaInquiryRow): SchoolInquiry {
  return createSchoolInquiry({
    id: row.id,
    requestType: row.requestType,
    schoolName: row.schoolName,
    contactName: row.contactName,
    email: row.email,
    phone: row.phone,
    studentCount: row.studentCount,
    topic: row.topic,
    selectedPlanOrService: row.selectedPlanOrService,
    preferredSchedule: row.preferredSchedule,
    notes: row.notes,
    status: row.status,
    customerId: row.customerId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export class PrismaInquiryRepository implements InquiryRepositoryPort {
  constructor(private readonly prisma: InquiryPrismaClient) {}

  public async findAll(): Promise<readonly SchoolInquiry[]> {
    const rows = await this.prisma.schoolInquiryRecord.findMany({
      orderBy: { createdAt: "desc" },
    });
    return Object.freeze(rows.map(mapInquiryRow));
  }

  public async findByCustomer(
    customerId: string,
    email: string,
  ): Promise<readonly SchoolInquiry[]> {
    const rows = await this.prisma.schoolInquiryRecord.findMany({
      where: {
        OR: [{ customerId: customerId.trim() }, { email: email.trim().toLowerCase() }],
      },
      orderBy: { createdAt: "desc" },
    });
    return Object.freeze(rows.map(mapInquiryRow));
  }

  public async findById(id: string): Promise<SchoolInquiry | null> {
    const row = await this.prisma.schoolInquiryRecord.findUnique({
      where: { id },
    });
    return row ? mapInquiryRow(row) : null;
  }

  public async save(inquiry: SchoolInquiry): Promise<SchoolInquiry> {
    const row = await this.prisma.schoolInquiryRecord.upsert({
      where: { id: inquiry.id },
      create: {
        id: inquiry.id,
        requestType: inquiry.requestType,
        schoolName: inquiry.schoolName,
        contactName: inquiry.contactName,
        email: inquiry.email,
        phone: inquiry.phone,
        studentCount: inquiry.studentCount,
        topic: inquiry.topic,
        selectedPlanOrService: inquiry.selectedPlanOrService,
        preferredSchedule: inquiry.preferredSchedule,
        notes: inquiry.notes,
        status: inquiry.status,
        customerId: inquiry.customerId,
      },
      update: {
        status: inquiry.status,
        notes: inquiry.notes,
      },
    });
    return mapInquiryRow(row);
  }
}

export class InMemoryInquiryRepository implements InquiryRepositoryPort {
  private readonly store: Map<string, SchoolInquiry>;

  constructor(initialItems: readonly SchoolInquiry[] = createInitialInquirySeed()) {
    this.store = new Map(initialItems.map((item) => [item.id, item]));
  }

  public async findAll(): Promise<readonly SchoolInquiry[]> {
    return Object.freeze(Array.from(this.store.values()));
  }

  public async findByCustomer(
    customerId: string,
    email: string,
  ): Promise<readonly SchoolInquiry[]> {
    const normalizedId = customerId.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const matched = Array.from(this.store.values()).filter(
      (item) =>
        (item.customerId !== null && item.customerId === normalizedId) ||
        item.email.toLowerCase() === normalizedEmail,
    );
    return Object.freeze(matched);
  }

  public async findById(id: string): Promise<SchoolInquiry | null> {
    return this.store.get(id) ?? null;
  }

  public async save(inquiry: SchoolInquiry): Promise<SchoolInquiry> {
    this.store.set(inquiry.id, inquiry);
    return inquiry;
  }
}

const RETRY_INTERVAL_MS = 30_000;
const INQUIRY_DEV_FALLBACK_SYMBOL = Symbol.for("aksaventra.inquiry.dev_fallback_state");

interface InquiryDevFallbackState {
  fallbackUntil: number;
  hasWarned: boolean;
}

interface GlobalWithInquiryFallbackState {
  [INQUIRY_DEV_FALLBACK_SYMBOL]?: InquiryDevFallbackState;
}

function getFallbackState(): InquiryDevFallbackState {
  const globalContainer = globalThis as GlobalWithInquiryFallbackState;
  if (!globalContainer[INQUIRY_DEV_FALLBACK_SYMBOL]) {
    globalContainer[INQUIRY_DEV_FALLBACK_SYMBOL] = {
      fallbackUntil: 0,
      hasWarned: false,
    };
  }
  return globalContainer[INQUIRY_DEV_FALLBACK_SYMBOL];
}

export class ResilientDevInquiryRepository implements InquiryRepositoryPort {
  constructor(
    private readonly primary: InquiryRepositoryPort,
    private readonly fallback: InquiryRepositoryPort,
    private readonly state: InquiryDevFallbackState = getFallbackState(),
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
          module: "inquiry",
          message:
            "PostgreSQL lokal belum tersedia atau skema belum dimigrasi. Modul inquiry beralih sementara ke in-memory (mode development).",
        });
      }
      return fallbackOp();
    }
  }

  public findAll(): Promise<readonly SchoolInquiry[]> {
    return this.runWithFallback(
      () => this.primary.findAll(),
      () => this.fallback.findAll(),
    );
  }

  public findByCustomer(customerId: string, email: string): Promise<readonly SchoolInquiry[]> {
    return this.runWithFallback(
      () => this.primary.findByCustomer(customerId, email),
      () => this.fallback.findByCustomer(customerId, email),
    );
  }

  public findById(id: string): Promise<SchoolInquiry | null> {
    return this.runWithFallback(
      () => this.primary.findById(id),
      () => this.fallback.findById(id),
    );
  }

  public save(inquiry: SchoolInquiry): Promise<SchoolInquiry> {
    return this.runWithFallback(
      () => this.primary.save(inquiry),
      () => this.fallback.save(inquiry),
    );
  }
}

const MAX_INQUIRY_AUDIT_ENTRIES = 200;

export class StructuredInquiryAuditLogger implements InquiryAuditLoggerPort {
  private readonly entries: InquiryAuditEvent[] = [];

  public record(event: InquiryAuditEvent): void {
    const frozenEvent: InquiryAuditEvent = Object.freeze({
      action: event.action,
      inquiryId: event.inquiryId,
      actorRole: event.actorRole,
      previousStatus: event.previousStatus,
      nextStatus: event.nextStatus,
      timestamp: event.timestamp,
    });

    this.entries.unshift(frozenEvent);
    if (this.entries.length > MAX_INQUIRY_AUDIT_ENTRIES) {
      this.entries.length = MAX_INQUIRY_AUDIT_ENTRIES;
    }

    getAppLoggerService().info({
      type: "SCHOOL_INQUIRY_AUDIT",
      action: frozenEvent.action,
      inquiryId: frozenEvent.inquiryId,
      actorRole: frozenEvent.actorRole,
      previousStatus: frozenEvent.previousStatus,
      nextStatus: frozenEvent.nextStatus,
    });
  }

  public getRecentEntries(limit = 50): readonly InquiryAuditEvent[] {
    return Object.freeze(this.entries.slice(0, Math.max(1, limit)));
  }

  public clear(): void {
    this.entries.length = 0;
  }
}

const INQUIRY_REPO_SYMBOL = Symbol.for("aksaventra.inquiry.repository");
const INQUIRY_AUDIT_SYMBOL = Symbol.for("aksaventra.inquiry.audit_logger");

interface GlobalWithInquiryStores {
  [INQUIRY_REPO_SYMBOL]?: InMemoryInquiryRepository;
  [INQUIRY_AUDIT_SYMBOL]?: StructuredInquiryAuditLogger;
}

export function getServerInquiryRepository(): InMemoryInquiryRepository {
  const globalContainer = globalThis as GlobalWithInquiryStores;
  if (!globalContainer[INQUIRY_REPO_SYMBOL]) {
    globalContainer[INQUIRY_REPO_SYMBOL] = new InMemoryInquiryRepository();
  }
  return globalContainer[INQUIRY_REPO_SYMBOL];
}

export function resetServerInquiryRepository(
  seed: readonly SchoolInquiry[] = createInitialInquirySeed(),
): InMemoryInquiryRepository {
  const globalContainer = globalThis as GlobalWithInquiryStores;
  const freshAdapter = new InMemoryInquiryRepository(seed);
  globalContainer[INQUIRY_REPO_SYMBOL] = freshAdapter;
  return freshAdapter;
}

export function getServerInquiryAuditLogger(): StructuredInquiryAuditLogger {
  const globalContainer = globalThis as GlobalWithInquiryStores;
  if (!globalContainer[INQUIRY_AUDIT_SYMBOL]) {
    globalContainer[INQUIRY_AUDIT_SYMBOL] = new StructuredInquiryAuditLogger();
  }
  return globalContainer[INQUIRY_AUDIT_SYMBOL];
}

export function resolveInquiryRepository(): InquiryRepositoryPort {
  const prisma = getPrismaService().getClient();
  if (prisma) {
    const prismaAdapter = new PrismaInquiryRepository(prisma);
    if (getAppConfig().isProduction()) {
      return prismaAdapter;
    }
    return new ResilientDevInquiryRepository(prismaAdapter, getServerInquiryRepository());
  }
  return getServerInquiryRepository();
}

export function resolveInquiryAuditLogger(): InquiryAuditLoggerPort {
  return getServerInquiryAuditLogger();
}

import { getAppLoggerService } from "@/core/services/app-logger-service";
import type { InquiryRepositoryPort } from "@/modules/inquiry/application/ports/inquiry-repository-port";
import type { SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";

const RETRY_INTERVAL_MS = 30_000;

interface InquiryDevFallbackState {
  fallbackUntil: number;
  hasWarned: boolean;
}

const INQUIRY_DEV_FALLBACK_SYMBOL = Symbol.for("aksaventra.inquiry.dev_fallback_state");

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

/**
 * Development-only resilient wrapper for inquiry persistence (ISO/IEC 27001 Annex A.8.31).
 * Never instantiated when NODE_ENV === "production".
 */
export class ResilientDevInquiryAdapter implements InquiryRepositoryPort {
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

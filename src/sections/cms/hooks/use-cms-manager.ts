"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { type AuthSessionStatus, getClientAuthService } from "@/core/auth/client-auth-service";
import { getErrorMessage } from "@/core/utils/errorUtils";
import type { CatalogAuditEvent } from "@/modules/catalog/application/ports/audit-logger-port";
import type {
  CreateCatalogItemInput,
  DeleteCatalogItemInput,
  UpdateCatalogItemInput,
} from "@/modules/catalog/application/schemas/catalog-input-schema";
import type { AdminCatalogSummary } from "@/modules/catalog/application/use-cases/get-admin-catalog-use-case";
import type { CatalogSnapshot } from "@/modules/catalog/domain/catalog-snapshot";
import type { PublicationStatus } from "@/modules/catalog/domain/publication-status";
import { HttpCatalogAdapter } from "@/modules/catalog/infrastructure/adapters/http-catalog-adapter";
import type { InquiryInboxSummary } from "@/modules/inquiry/application/use-cases/list-school-inquiries-use-case";
import type { InquiryStatus } from "@/modules/inquiry/domain/inquiry-status";
import type { SchoolInquiry } from "@/modules/inquiry/domain/school-inquiry";
import { HttpInquiryAdapter } from "@/modules/inquiry/infrastructure/adapters/http-inquiry-adapter";

export type CmsAuthPhase = "checking" | "unauthenticated" | "authenticated";

export interface CmsFeedback {
  readonly tone: "success" | "destructive";
  readonly title: string;
  readonly message: string;
}

export interface UseCmsManagerReturn {
  readonly authPhase: CmsAuthPhase;
  readonly session: AuthSessionStatus | null;
  readonly authError: string | null;
  readonly isAuthSubmitting: boolean;
  readonly isLoadingData: boolean;
  readonly isMutating: boolean;
  readonly dataError: string | null;
  readonly feedback: CmsFeedback | null;
  readonly snapshot: CatalogSnapshot | null;
  readonly catalogSummary: AdminCatalogSummary | null;
  readonly auditLogs: readonly CatalogAuditEvent[];
  readonly inquiries: readonly SchoolInquiry[];
  readonly inquirySummary: InquiryInboxSummary | null;
  readonly clearFeedback: () => void;
  readonly login: (email: string, password: string) => Promise<boolean>;
  readonly logout: () => Promise<void>;
  readonly refreshAll: () => Promise<void>;
  readonly createCatalogItem: (input: CreateCatalogItemInput, label: string) => Promise<boolean>;
  readonly updateCatalogItem: (input: UpdateCatalogItemInput, label: string) => Promise<boolean>;
  readonly deleteCatalogItem: (input: DeleteCatalogItemInput, label: string) => Promise<boolean>;
  readonly togglePublicationStatus: (
    kind: "product" | "service" | "pricing",
    id: string,
    nextStatus: PublicationStatus,
    label: string,
  ) => Promise<boolean>;
  readonly updateInquiryStatus: (id: string, status: InquiryStatus) => Promise<boolean>;
}

export function useCmsManager(): UseCmsManagerReturn {
  const catalogAdapter = useMemo(() => new HttpCatalogAdapter(), []);
  const inquiryAdapter = useMemo(() => new HttpInquiryAdapter(), []);

  const [authPhase, setAuthPhase] = useState<CmsAuthPhase>("checking");
  const [session, setSession] = useState<AuthSessionStatus | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<CmsFeedback | null>(null);

  const [snapshot, setSnapshot] = useState<CatalogSnapshot | null>(null);
  const [catalogSummary, setCatalogSummary] = useState<AdminCatalogSummary | null>(null);
  const [auditLogs, setAuditLogs] = useState<readonly CatalogAuditEvent[]>([]);
  const [inquiries, setInquiries] = useState<readonly SchoolInquiry[]>([]);
  const [inquirySummary, setInquirySummary] = useState<InquiryInboxSummary | null>(null);

  const clearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const refreshAll = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [adminCatalog, adminInquiries] = await Promise.all([
        catalogAdapter.fetchAdminCatalog(),
        inquiryAdapter.fetchAdminInquiries(),
      ]);
      setSnapshot(adminCatalog.snapshot);
      setCatalogSummary(adminCatalog.summary);
      setAuditLogs(adminCatalog.auditLogs);
      setInquiries(adminInquiries.inquiries);
      setInquirySummary(adminInquiries.summary);
    } catch (error) {
      setDataError(
        getErrorMessage(error, "Gagal memuat data CMS. Silakan muat ulang atau login kembali."),
      );
    } finally {
      setIsLoadingData(false);
    }
  }, [catalogAdapter, inquiryAdapter]);

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      setAuthPhase("checking");
      try {
        const status = await getClientAuthService().getSession();
        if (cancelled) {
          return;
        }
        setSession(status);
        if (status.authenticated) {
          setAuthPhase("authenticated");
          await refreshAll();
        } else {
          setAuthPhase("unauthenticated");
        }
      } catch {
        if (!cancelled) {
          setSession(null);
          setAuthPhase("unauthenticated");
        }
      }
    }

    void checkSession();

    return () => {
      cancelled = true;
    };
  }, [refreshAll]);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setIsAuthSubmitting(true);
      setAuthError(null);
      try {
        const nextSession = await getClientAuthService().login({ email, password });
        if (!nextSession.authenticated) {
          setAuthError("Autentikasi gagal. Periksa email dan kata sandi admin Anda.");
          return false;
        }
        setSession(nextSession);
        setAuthPhase("authenticated");
        setFeedback({
          tone: "success",
          title: "Sesi Admin Aktif",
          message: "Selamat datang di Aksaventra CMS. Seluruh perubahan tercatat di log audit.",
        });
        await refreshAll();
        return true;
      } catch (error) {
        setAuthError(
          getErrorMessage(error, "Gagal masuk ke CMS. Periksa email dan kata sandi Anda."),
        );
        return false;
      } finally {
        setIsAuthSubmitting(false);
      }
    },
    [refreshAll],
  );

  const logout = useCallback(async () => {
    setIsAuthSubmitting(true);
    try {
      await getClientAuthService().logout();
    } catch {
      // Tetap bersihkan state lokal meskipun server session sudah kedaluwarsa.
    } finally {
      setSession(null);
      setSnapshot(null);
      setCatalogSummary(null);
      setAuditLogs([]);
      setInquiries([]);
      setInquirySummary(null);
      setFeedback(null);
      setDataError(null);
      setAuthError(null);
      setAuthPhase("unauthenticated");
      setIsAuthSubmitting(false);
    }
  }, []);

  const createCatalogItem = useCallback(
    async (input: CreateCatalogItemInput, label: string): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogAdapter.createItem(input);
        await refreshAll();
        setFeedback({
          tone: "success",
          title: "Data berhasil ditambahkan",
          message: `${label} telah disimpan dan dicatat ke log audit CMS.`,
        });
        return true;
      } catch (error) {
        setFeedback({
          tone: "destructive",
          title: "Gagal menambahkan data",
          message: getErrorMessage(error, `Tidak dapat menyimpan ${label}.`),
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [catalogAdapter, refreshAll],
  );

  const updateCatalogItem = useCallback(
    async (input: UpdateCatalogItemInput, label: string): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogAdapter.updateItem(input);
        await refreshAll();
        setFeedback({
          tone: "success",
          title: "Perubahan tersimpan",
          message: `${label} berhasil diperbarui.`,
        });
        return true;
      } catch (error) {
        setFeedback({
          tone: "destructive",
          title: "Gagal memperbarui data",
          message: getErrorMessage(error, `Tidak dapat memperbarui ${label}.`),
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [catalogAdapter, refreshAll],
  );

  const deleteCatalogItem = useCallback(
    async (input: DeleteCatalogItemInput, label: string): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogAdapter.deleteItem(input);
        await refreshAll();
        setFeedback({
          tone: "success",
          title: "Data berhasil dihapus",
          message: `${label} telah dihapus dari katalog Aksaventra.`,
        });
        return true;
      } catch (error) {
        setFeedback({
          tone: "destructive",
          title: "Gagal menghapus data",
          message: getErrorMessage(error, `Tidak dapat menghapus ${label}.`),
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [catalogAdapter, refreshAll],
  );

  const togglePublicationStatus = useCallback(
    async (
      kind: "product" | "service" | "pricing",
      id: string,
      nextStatus: PublicationStatus,
      label: string,
    ): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogAdapter.updateItem({
          kind,
          id,
          status: nextStatus,
        });
        await refreshAll();
        setFeedback({
          tone: "success",
          title:
            nextStatus === "PUBLISHED" ? "Konten dipublikasikan" : "Konten diubah ke mode DRAFT",
          message:
            nextStatus === "PUBLISHED"
              ? `${label} kini tampil di halaman landing publik.`
              : `${label} kini disembunyikan dari halaman landing publik.`,
        });
        return true;
      } catch (error) {
        setFeedback({
          tone: "destructive",
          title: "Gagal mengubah status publikasi",
          message: getErrorMessage(error, `Status ${label} gagal diperbarui.`),
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [catalogAdapter, refreshAll],
  );

  const updateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus): Promise<boolean> => {
      setIsMutating(true);
      try {
        await inquiryAdapter.updateStatus({ id, status });
        await refreshAll();
        setFeedback({
          tone: "success",
          title: "Status inquiry diperbarui",
          message: `Permintaan sekolah ${id} diperbarui menjadi ${status}.`,
        });
        return true;
      } catch (error) {
        setFeedback({
          tone: "destructive",
          title: "Gagal memperbarui inquiry",
          message: getErrorMessage(error, "Status tindak lanjut inquiry gagal diperbarui."),
        });
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [inquiryAdapter, refreshAll],
  );

  return {
    authPhase,
    session,
    authError,
    isAuthSubmitting,
    isLoadingData,
    isMutating,
    dataError,
    feedback,
    snapshot,
    catalogSummary,
    auditLogs,
    inquiries,
    inquirySummary,
    clearFeedback,
    login,
    logout,
    refreshAll,
    createCatalogItem,
    updateCatalogItem,
    deleteCatalogItem,
    togglePublicationStatus,
    updateInquiryStatus,
  };
}

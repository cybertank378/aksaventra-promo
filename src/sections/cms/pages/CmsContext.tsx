"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { type AuthSessionStatus, getClientAuthService } from "@/core/auth/client-auth-service";
import { getErrorMessage } from "@/core/utils/errorUtils";
import type { AdminCatalogSummary } from "@/modules/catalog/domain/dto/CatalogResponseDTO";
import type { CatalogSnapshot } from "@/modules/catalog/domain/entities/CatalogEntity";
import type { CatalogAuditEvent } from "@/modules/catalog/domain/interfaces/CatalogInterfaces";
import type { PublicationStatus } from "@/modules/catalog/domain/value-objects/CatalogCode";
import type {
  CreateCatalogItemInput,
  DeleteCatalogItemInput,
  UpdateCatalogItemInput,
} from "@/modules/catalog/infrastructure/validators/catalog.validator";
import { useCatalogApi } from "@/modules/catalog/presentation/hooks/useCatalogApi";
import type {
  AdminNotificationChannelStatusDTO,
  InquiryInboxSummary,
} from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { InquiryStatus } from "@/modules/inquiry/domain/value-objects/InquiryCode";
import { useInquiryApi } from "@/modules/inquiry/presentation/hooks/useInquiryApi";

export type CmsAuthPhase = "checking" | "unauthenticated" | "authenticated";

export interface CmsFeedback {
  readonly tone: "success" | "destructive";
  readonly title: string;
  readonly message: string;
}

export interface CmsContextValue {
  readonly authPhase: CmsAuthPhase;
  readonly session: AuthSessionStatus | null;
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
  readonly notificationStatus: AdminNotificationChannelStatusDTO | null;
  readonly clearFeedback: () => void;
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

const CmsContext = React.createContext<CmsContextValue | null>(null);

export interface CmsProviderProps {
  readonly initialSession?: AuthSessionStatus;
  readonly children: React.ReactNode;
}

export function CmsProvider({ initialSession, children }: CmsProviderProps) {
  const router = useRouter();
  const catalogApi = useCatalogApi();
  const inquiryApi = useInquiryApi();

  const hasInitialAuth = Boolean(initialSession?.authenticated);
  const [authPhase, setAuthPhase] = React.useState<CmsAuthPhase>(
    hasInitialAuth ? "authenticated" : "checking",
  );
  const [session, setSession] = React.useState<AuthSessionStatus | null>(initialSession ?? null);
  const [isAuthSubmitting, setIsAuthSubmitting] = React.useState(false);

  const [isLoadingData, setIsLoadingData] = React.useState(hasInitialAuth);
  const [isMutating, setIsMutating] = React.useState(false);
  const [dataError, setDataError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<CmsFeedback | null>(null);

  const [snapshot, setSnapshot] = React.useState<CatalogSnapshot | null>(null);
  const [catalogSummary, setCatalogSummary] = React.useState<AdminCatalogSummary | null>(null);
  const [auditLogs, setAuditLogs] = React.useState<readonly CatalogAuditEvent[]>([]);
  const [inquiries, setInquiries] = React.useState<readonly SchoolInquiry[]>([]);
  const [inquirySummary, setInquirySummary] = React.useState<InquiryInboxSummary | null>(null);
  const [notificationStatus, setNotificationStatus] =
    React.useState<AdminNotificationChannelStatusDTO | null>(null);

  const clearFeedback = React.useCallback(() => setFeedback(null), []);

  const clearSensitiveState = React.useCallback(() => {
    setSession(null);
    setSnapshot(null);
    setCatalogSummary(null);
    setAuditLogs([]);
    setInquiries([]);
    setInquirySummary(null);
    setNotificationStatus(null);
    setFeedback(null);
    setDataError(null);
  }, []);

  const refreshAll = React.useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [adminCatalog, adminInquiries] = await Promise.all([
        catalogApi.fetchAdminCatalog(),
        inquiryApi.fetchAdminInquiries(),
      ]);
      setSnapshot(adminCatalog.snapshot);
      setCatalogSummary(adminCatalog.summary);
      setAuditLogs(adminCatalog.auditLogs);
      setInquiries(adminInquiries.inquiries);
      setInquirySummary(adminInquiries.summary);
      setNotificationStatus(adminInquiries.notificationStatus ?? null);
    } catch (error) {
      const message = getErrorMessage(
        error,
        "Gagal memuat data CMS. Silakan muat ulang atau login kembali.",
      );
      if (message.toLowerCase().includes("autentikasi")) {
        clearSensitiveState();
        setAuthPhase("unauthenticated");
        router.replace("/login");
        router.refresh();
        return;
      }
      setDataError(message);
    } finally {
      setIsLoadingData(false);
    }
  }, [catalogApi, clearSensitiveState, inquiryApi, router]);

  React.useEffect(() => {
    let cancelled = false;

    async function bootstrapSession() {
      if (hasInitialAuth) {
        await refreshAll();
        return;
      }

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
          clearSensitiveState();
          setAuthPhase("unauthenticated");
        }
      }
    }

    void bootstrapSession();

    return () => {
      cancelled = true;
    };
  }, [clearSensitiveState, hasInitialAuth, refreshAll]);

  const logout = React.useCallback(async () => {
    setIsAuthSubmitting(true);
    try {
      await getClientAuthService().logout();
    } catch {
      // Tetap bersihkan state lokal meskipun sesi server kedaluwarsa.
    } finally {
      clearSensitiveState();
      setAuthPhase("unauthenticated");
      setIsAuthSubmitting(false);
      router.replace("/login");
      router.refresh();
    }
  }, [clearSensitiveState, router]);

  const createCatalogItem = React.useCallback(
    async (input: CreateCatalogItemInput, label: string): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogApi.createItem(input);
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
    [catalogApi, refreshAll],
  );

  const updateCatalogItem = React.useCallback(
    async (input: UpdateCatalogItemInput, label: string): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogApi.updateItem(input);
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
    [catalogApi, refreshAll],
  );

  const deleteCatalogItem = React.useCallback(
    async (input: DeleteCatalogItemInput, label: string): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogApi.deleteItem(input);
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
    [catalogApi, refreshAll],
  );

  const togglePublicationStatus = React.useCallback(
    async (
      kind: "product" | "service" | "pricing",
      id: string,
      nextStatus: PublicationStatus,
      label: string,
    ): Promise<boolean> => {
      setIsMutating(true);
      try {
        await catalogApi.updateItem({ kind, id, status: nextStatus });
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
    [catalogApi, refreshAll],
  );

  const updateInquiryStatus = React.useCallback(
    async (id: string, status: InquiryStatus): Promise<boolean> => {
      setIsMutating(true);
      try {
        await inquiryApi.updateStatus({ id, status });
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
    [inquiryApi, refreshAll],
  );

  const value = React.useMemo<CmsContextValue>(
    () => ({
      authPhase,
      session,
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
      notificationStatus,
      clearFeedback,
      logout,
      refreshAll,
      createCatalogItem,
      updateCatalogItem,
      deleteCatalogItem,
      togglePublicationStatus,
      updateInquiryStatus,
    }),
    [
      auditLogs,
      authPhase,
      catalogSummary,
      clearFeedback,
      createCatalogItem,
      dataError,
      deleteCatalogItem,
      feedback,
      inquiries,
      inquirySummary,
      isAuthSubmitting,
      isLoadingData,
      isMutating,
      logout,
      notificationStatus,
      refreshAll,
      session,
      snapshot,
      togglePublicationStatus,
      updateCatalogItem,
      updateInquiryStatus,
    ],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCmsContext(): CmsContextValue {
  const context = React.useContext(CmsContext);
  if (!context) {
    throw new Error("useCmsContext harus digunakan di dalam <CmsProvider>.");
  }
  return context;
}

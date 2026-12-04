"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { getErrorMessage } from "@/core/utils/errorUtils";
import type { CustomerAccountPublicDTO } from "@/modules/customer/domain/dto/CustomerResponseDTO";
import { useCustomerApi } from "@/modules/customer/presentation/hooks/useCustomerApi";
import type { CustomerInquirySummary } from "@/modules/inquiry/domain/dto/InquiryResponseDTO";
import type { SchoolInquiry } from "@/modules/inquiry/domain/entities/InquiryEntity";
import type { CreateCustomerInquiryReceipt } from "@/modules/inquiry/infrastructure/http/InquiryHttpClient";
import type { SubmitCustomerPortalInquiryInput } from "@/modules/inquiry/infrastructure/validators/inquiry.validator";
import { useInquiryApi } from "@/modules/inquiry/presentation/hooks/useInquiryApi";
import type { PortalCatalogOptions } from "@/sections/portal/molecules/PortalFormView";

export interface PortalFeedbackMessage {
  readonly tone: "success" | "destructive";
  readonly title: string;
  readonly message: string;
}

export interface PortalContextValue {
  readonly customer: CustomerAccountPublicDTO;
  readonly catalogOptions: PortalCatalogOptions;
  readonly inquiries: readonly SchoolInquiry[];
  readonly summary: CustomerInquirySummary;
  readonly isLoadingInquiries: boolean;
  readonly isSubmittingRequest: boolean;
  readonly isLoggingOut: boolean;
  readonly dataError: string | null;
  readonly feedback: PortalFeedbackMessage | null;
  readonly clearFeedback: () => void;
  readonly refreshInquiries: () => Promise<void>;
  readonly submitPortalRequest: (
    input: SubmitCustomerPortalInquiryInput,
  ) => Promise<CreateCustomerInquiryReceipt>;
  readonly logout: () => Promise<void>;
}

const EMPTY_SUMMARY: CustomerInquirySummary = Object.freeze({
  total: 0,
  demoCount: 0,
  partnershipCount: 0,
  activeCount: 0,
  scheduledCount: 0,
  closedCount: 0,
});

const PortalContext = React.createContext<PortalContextValue | null>(null);

export interface PortalProviderProps {
  readonly initialCustomer: CustomerAccountPublicDTO;
  readonly catalogOptions: PortalCatalogOptions;
  readonly children: React.ReactNode;
}

export function PortalProvider({ initialCustomer, catalogOptions, children }: PortalProviderProps) {
  const router = useRouter();
  const customerApi = useCustomerApi();
  const inquiryApi = useInquiryApi();

  const [customer] = React.useState<CustomerAccountPublicDTO>(initialCustomer);
  const [inquiries, setInquiries] = React.useState<readonly SchoolInquiry[]>([]);
  const [summary, setSummary] = React.useState<CustomerInquirySummary>(EMPTY_SUMMARY);
  const [isLoadingInquiries, setIsLoadingInquiries] = React.useState(true);
  const [isSubmittingRequest, setIsSubmittingRequest] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [dataError, setDataError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<PortalFeedbackMessage | null>(null);

  const clearFeedback = React.useCallback(() => setFeedback(null), []);

  const refreshInquiries = React.useCallback(async () => {
    setIsLoadingInquiries(true);
    setDataError(null);
    try {
      const payload = await inquiryApi.fetchOwnInquiries();
      setInquiries(payload.inquiries);
      setSummary(payload.summary);
    } catch (error) {
      setDataError(
        getErrorMessage(error, "Gagal memuat riwayat pengajuan demo dan kerja sama sekolah."),
      );
    } finally {
      setIsLoadingInquiries(false);
    }
  }, [inquiryApi]);

  React.useEffect(() => {
    void refreshInquiries();
  }, [refreshInquiries]);

  const submitPortalRequest = React.useCallback(
    async (input: SubmitCustomerPortalInquiryInput): Promise<CreateCustomerInquiryReceipt> => {
      setIsSubmittingRequest(true);
      setFeedback(null);
      try {
        const receipt = await inquiryApi.submitPortalInquiry(input);
        await refreshInquiries();
        setFeedback({
          tone: "success",
          title:
            input.requestType === "PARTNERSHIP"
              ? "Pengajuan Kerja Sama & RAB Diterima"
              : "Pengajuan Demo Berhasil Dikirim",
          message: `Nomor referensi ${receipt.referenceId} telah tercatat dan otomatis masuk ke tim konsultan Aksaventra.`,
        });
        return receipt;
      } catch (error) {
        const message = getErrorMessage(
          error,
          "Pengajuan gagal diproses. Periksa kembali kelengkapan formulir Anda.",
        );
        setFeedback({
          tone: "destructive",
          title: "Pengajuan Gagal Diproses",
          message,
        });
        throw error;
      } finally {
        setIsSubmittingRequest(false);
      }
    },
    [inquiryApi, refreshInquiries],
  );

  const logout = React.useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await customerApi.logout();
      router.replace("/portal/login");
      router.refresh();
    } catch (error) {
      setFeedback({
        tone: "destructive",
        title: "Gagal Mengakhiri Sesi",
        message: getErrorMessage(error, "Terjadi kendala saat keluar dari Portal Pelanggan."),
      });
    } finally {
      setIsLoggingOut(false);
    }
  }, [customerApi, router]);

  const value = React.useMemo<PortalContextValue>(
    () => ({
      customer,
      catalogOptions,
      inquiries,
      summary,
      isLoadingInquiries,
      isSubmittingRequest,
      isLoggingOut,
      dataError,
      feedback,
      clearFeedback,
      refreshInquiries,
      submitPortalRequest,
      logout,
    }),
    [
      catalogOptions,
      clearFeedback,
      customer,
      dataError,
      feedback,
      inquiries,
      isLoadingInquiries,
      isLoggingOut,
      isSubmittingRequest,
      logout,
      refreshInquiries,
      submitPortalRequest,
      summary,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortalContext(): PortalContextValue {
  const context = React.useContext(PortalContext);
  if (!context) {
    throw new Error("usePortalContext must be used inside a <PortalProvider>.");
  }
  return context;
}

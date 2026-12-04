"use client";

import { useMemo } from "react";
import { InquiryHttpClient } from "@/modules/inquiry/infrastructure/http/InquiryHttpClient";

/**
 * Presentation API hook for the Inquiry module.
 * Consumed by Promotion, CMS, and Portal sections to interact with /api/inquiry & /api/customer/inquiries.
 */
export function useInquiryApi() {
  return useMemo(() => new InquiryHttpClient(), []);
}

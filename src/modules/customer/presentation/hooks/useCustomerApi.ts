"use client";

import { useMemo } from "react";
import { CustomerHttpClient } from "@/modules/customer/infrastructure/http/CustomerHttpClient";

/**
 * Presentation API hook for the Customer module.
 * Consumed by Portal pages/context to interact with /api/customer/auth cleanly.
 */
export function useCustomerApi() {
  return useMemo(() => new CustomerHttpClient(), []);
}

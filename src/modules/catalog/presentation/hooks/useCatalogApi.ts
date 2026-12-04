"use client";

import { useMemo } from "react";
import { CatalogHttpClient } from "@/modules/catalog/infrastructure/http/CatalogHttpClient";

/**
 * Presentation API hook for the Catalog module.
 * Consumed by Promotion and CMS pages/context to interact with /api/catalog cleanly.
 */
export function useCatalogApi() {
  return useMemo(() => new CatalogHttpClient(), []);
}

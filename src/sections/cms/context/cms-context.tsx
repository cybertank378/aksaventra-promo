"use client";

import * as React from "react";
import type { AuthSessionStatus } from "@/core/auth/client-auth-service";
import { type UseCmsManagerReturn, useCmsManager } from "@/sections/cms/hooks/use-cms-manager";

const CmsContext = React.createContext<UseCmsManagerReturn | null>(null);

export interface CmsProviderProps {
  readonly initialSession?: AuthSessionStatus;
  readonly children: React.ReactNode;
}

export function CmsProvider({ initialSession, children }: CmsProviderProps) {
  const manager = useCmsManager(initialSession);
  return <CmsContext.Provider value={manager}>{children}</CmsContext.Provider>;
}

export function useCmsContext(): UseCmsManagerReturn {
  const context = React.useContext(CmsContext);
  if (!context) {
    throw new Error("useCmsContext harus digunakan di dalam <CmsProvider>.");
  }
  return context;
}

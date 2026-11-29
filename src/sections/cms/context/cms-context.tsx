"use client";

import * as React from "react";
import { type UseCmsManagerReturn, useCmsManager } from "@/sections/cms/hooks/use-cms-manager";

const CmsContext = React.createContext<UseCmsManagerReturn | null>(null);

export interface CmsProviderProps {
  readonly children: React.ReactNode;
}

export function CmsProvider({ children }: CmsProviderProps) {
  const manager = useCmsManager();
  return <CmsContext.Provider value={manager}>{children}</CmsContext.Provider>;
}

export function useCmsContext(): UseCmsManagerReturn {
  const context = React.useContext(CmsContext);
  if (!context) {
    throw new Error("useCmsContext harus digunakan di dalam <CmsProvider>.");
  }
  return context;
}

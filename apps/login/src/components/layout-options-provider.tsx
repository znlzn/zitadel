"use client";

import { DEFAULT_LAYOUT_OPTIONS, LayoutOptions } from "@/lib/layout-options";
import { createContext, ReactNode, useContext } from "react";

const LayoutOptionsContext = createContext<LayoutOptions>(DEFAULT_LAYOUT_OPTIONS);

export function LayoutOptionsProvider({ options, children }: { options: LayoutOptions; children: ReactNode }) {
  return <LayoutOptionsContext.Provider value={options}>{children}</LayoutOptionsContext.Provider>;
}

export function useLayoutOptions(): LayoutOptions {
  return useContext(LayoutOptionsContext);
}

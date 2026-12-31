"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { PortfolioData } from "@/lib/portfolio-types";
import { hexToHslTuple } from "@/lib/color-utils";

interface PortfolioContextValue {
  data: PortfolioData;
  setData: (next: PortfolioData) => void;
  refresh: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({
  initialData,
  children,
}: {
  initialData: PortfolioData;
  children: ReactNode;
}) {
  const [data, setDataState] = useState<PortfolioData>(initialData);

  // Apply custom accent hex dynamically to CSS variable --accent
  useEffect(() => {
    const hsl = hexToHslTuple(data.appearance?.accentHex || "#1F8A93");
    document.documentElement.style.setProperty("--accent", hsl);
  }, [data.appearance?.accentHex]);

  const setData = useCallback((next: PortfolioData) => {
    setDataState(next);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/portfolio", { cache: "no-store" });
      if (res.ok) {
        const fresh = (await res.json()) as PortfolioData;
        setDataState(fresh);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  return (
    <PortfolioContext.Provider value={{ data, setData, refresh }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}

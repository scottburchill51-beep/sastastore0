"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PKR_PER_USD } from "@/lib/currency";

export type Currency = "PKR" | "USD";
type CurrencyContextValue = { currency: Currency; setCurrency: (currency: Currency) => void; formatMoney: (amountPkr: number) => string };
const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("PKR");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("sastastore-currency");
      if (saved === "PKR" || saved === "USD") setCurrencyState(saved);
    } catch {}
  }, []);
  const setCurrency = (next: Currency) => {
    setCurrencyState(next);
    try { window.localStorage.setItem("sastastore-currency", next); } catch {}
  };
  const formatMoney = (amountPkr: number) => new Intl.NumberFormat(currency === "PKR" ? "en-PK" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "PKR" ? 0 : 2,
  }).format(currency === "PKR" ? amountPkr : amountPkr / PKR_PER_USD);
  const value = useMemo(() => ({ currency, setCurrency, formatMoney }), [currency]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error("useCurrency must be used inside CurrencyProvider");
  return context;
}

export function CurrencyAmount({ amountPkr, className }: { amountPkr: number; className?: string }) {
  const { formatMoney } = useCurrency();
  return <span className={className}>{formatMoney(amountPkr)}</span>;
}

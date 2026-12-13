"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type StoreCurrency = "PKR" | "USD";
export const USD_TO_PKR_REFERENCE = 276.31;

type CurrencyContextValue = { currency: StoreCurrency; setCurrency: (currency: StoreCurrency) => void };
const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const STORAGE_KEY = "sastastore-display-currency-v1";

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<StoreCurrency>("PKR");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "USD" || saved === "PKR") setCurrencyState(saved);
    } catch {}
  }, []);
  const setCurrency = (next: StoreCurrency) => {
    setCurrencyState(next);
    try { window.localStorage.setItem(STORAGE_KEY, next); } catch {}
  };
  return <CurrencyContext.Provider value={{ currency, setCurrency }}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const value = useContext(CurrencyContext);
  if (!value) throw new Error("useCurrency must be used inside CurrencyProvider");
  return value;
}

export function formatCurrency(amount: number, currency: StoreCurrency) {
  if (currency === "USD") {
    return "~$" + new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount / USD_TO_PKR_REFERENCE);
  }
  return "Rs. " + new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 }).format(amount);
}

export function CurrencyPrice({ amount, className = "" }: { amount: number; className?: string }) {
  const { currency } = useCurrency();
  return <span className={className}>{formatCurrency(amount, currency)}</span>;
}

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();
  return (
    <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce8df] bg-white px-2.5 py-2 text-xs font-bold text-[#17372e]">
      <span className="sr-only">Display currency</span>
      <span aria-hidden="true">Currency</span>
      <select aria-label="Display currency" value={currency} onChange={(event) => setCurrency(event.target.value as StoreCurrency)} className="cursor-pointer bg-transparent font-extrabold outline-none">
        <option value="PKR">PKR</option>
        <option value="USD">USD</option>
      </select>
    </label>
  );
}

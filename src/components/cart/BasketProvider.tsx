"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/types/product";

export type BasketLine = {
  productSlug: string;
  productName: string;
  planId: string;
  planName: string;
  unitPrice: number;
  quantity: number;
};

type BasketContextValue = {
  items: BasketLine[];
  count: number;
  addItem: (product: Product, planId?: string) => void;
  removeItem: (productSlug: string, planId: string) => void;
  setQuantity: (productSlug: string, planId: string, quantity: number) => void;
  clear: () => void;
};

const BasketContext = createContext<BasketContextValue | null>(null);
const STORAGE_KEY = "sastastore-basket-v1";

export function BasketProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BasketLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed.filter((item) =>
            item && typeof item.productSlug === "string" &&
            typeof item.planId === "string" &&
            Number.isInteger(item.quantity) && item.quantity > 0
          ));
        }
      }
    } catch {
      setItems([]);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);

  const addItem = useCallback((product: Product, planId?: string) => {
    if (product.availability === "out-of-stock") return;
    const plan = planId
      ? product.plans.find((entry) => entry.id === planId && entry.available !== false)
      : [...product.plans].filter((entry) => entry.available !== false && Number(entry.price) > 0)
          .sort((a, b) => Number(a.price) - Number(b.price))[0];
    if (!plan || !Number.isFinite(Number(plan.price)) || Number(plan.price) <= 0) return;
    setItems((current) => {
      const found = current.find((entry) => entry.productSlug === product.slug && entry.planId === plan.id);
      if (found) return current.map((entry) =>
        entry.productSlug === product.slug && entry.planId === plan.id
          ? { ...entry, quantity: Math.min(10, entry.quantity + 1) } : entry
      );
      return [...current, {
        productSlug: product.slug, productName: product.name,
        planId: plan.id, planName: plan.name,
        unitPrice: Number(plan.price), quantity: 1,
      }];
    });
  }, []);

  const removeItem = useCallback((productSlug: string, planId: string) => {
    setItems((current) => current.filter((entry) => !(entry.productSlug === productSlug && entry.planId === planId)));
  }, []);

  const setQuantity = useCallback((productSlug: string, planId: string, quantity: number) => {
    if (quantity < 1) return removeItem(productSlug, planId);
    setItems((current) => current.map((entry) =>
      entry.productSlug === productSlug && entry.planId === planId
        ? { ...entry, quantity: Math.min(10, quantity) } : entry
    ));
  }, [removeItem]);

  const clear = useCallback(() => setItems([]), []);
  const value = useMemo(() => ({
    items, count: items.reduce((sum, entry) => sum + entry.quantity, 0),
    addItem, removeItem, setQuantity, clear,
  }), [items, addItem, removeItem, setQuantity, clear]);

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket() {
  const value = useContext(BasketContext);
  if (!value) throw new Error("useBasket must be used within BasketProvider");
  return value;
}

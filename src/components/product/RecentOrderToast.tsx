"use client";

import { useEffect, useState } from "react";
import { ShoppingBag, X } from "lucide-react";

type RecentOrder = { productName: string; createdAt: string };

export function RecentOrderToast() {
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let cycleTimer: ReturnType<typeof setInterval> | undefined;

    async function loadOrders() {
      try {
        const response = await fetch("/api/store/recent-orders", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled && Array.isArray(data.orders)) {
          const safeOrders = data.orders.filter((item: unknown): item is RecentOrder =>
            !!item && typeof item === "object" &&
            typeof (item as RecentOrder).productName === "string" &&
            typeof (item as RecentOrder).createdAt === "string"
          );
          setOrders(safeOrders);
        }
      } catch {
        // Activity is optional; never show fabricated fallback notifications.
      }
    }

    showTimer = setTimeout(() => {
      void loadOrders().then(() => {
        if (cancelled) return;
        setVisible(true);
        hideTimer = setTimeout(() => setVisible(false), 5000);
        cycleTimer = setInterval(() => {
          void loadOrders();
          setActiveIndex((current) => current + 1);
          setVisible(true);
          if (hideTimer) clearTimeout(hideTimer);
          hideTimer = setTimeout(() => setVisible(false), 5000);
        }, 30000);
      });
    }, 10000);

    return () => {
      cancelled = true;
      if (showTimer) clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
      if (cycleTimer) clearInterval(cycleTimer);
    };
  }, []);

  if (!visible || orders.length === 0) return null;
  const order = orders[activeIndex % orders.length];

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-[70] w-[calc(100vw-2rem)] max-w-[360px] sm:bottom-6 sm:left-6" aria-live="polite">
      <div className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#dce8df] bg-white p-4 shadow-[0_16px_50px_rgba(18,59,50,.18)]">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf6f0] text-[#267253]"><ShoppingBag className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-[#267253]">Recent verified order</p>
          <p className="mt-1 truncate text-sm font-extrabold text-[#17372e]">{order.productName}</p>
          <p className="mt-1 text-xs text-slate-500">A customer recently completed this purchase.</p>
        </div>
        <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss recent order notification" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductLogo } from "@/components/product/ProductLogo";
import { useBasket } from "@/components/cart/BasketProvider";
import type { Product } from "@/types/product";
import { formatCurrency, useCurrency } from "@/components/currency/CurrencyProvider";

type ProductCardProps = { product: Product; priority?: boolean };

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem } = useBasket();
  const { currency } = useCurrency();
  const [added, setAdded] = useState(false);
  const validPlans = product.plans
    .map(plan => ({ ...plan, numericPrice: Number(plan.price), numericOriginalPrice: plan.originalPrice == null ? null : Number(plan.originalPrice) }))
    .filter(plan => plan.available !== false && Number.isFinite(plan.numericPrice) && plan.numericPrice > 0);
  const lowestPlan = [...validPlans].sort((a,b) => a.numericPrice-b.numericPrice)[0] || null;
  const preferredPlan = product.slug === "chatgpt-plus"
    ? validPlans.find((plan) => /renewal/i.test(plan.name))
    : null;
  const [selectedPlanId, setSelectedPlanId] = useState(
    preferredPlan?.id || lowestPlan?.id || "",
  );
  const selectedPlan = validPlans.find((plan) => plan.id === selectedPlanId) || lowestPlan;
  const lowestPrice = lowestPlan?.numericPrice ?? null;
  const originalPrice = lowestPlan?.numericOriginalPrice ?? null;
  const hasDiscount = originalPrice !== null && Number.isFinite(originalPrice) && originalPrice > (lowestPrice ?? 0);
  const discountPercent = hasDiscount ? Math.round(((originalPrice! - lowestPrice!) / originalPrice!) * 100) : 0;
  const hasMultiplePlans = product.plans.length > 1;

  function quickAdd() {
    if (!selectedPlan || product.availability === "out-of-stock") return;
    addItem(product, selectedPlan.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  }

  return <article data-reveal className="group relative flex h-full min-h-[520px] sm:min-h-[590px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#dce8df] bg-white p-3 shadow-[0_8px_30px_rgba(16,45,34,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#9bc9ad] hover:shadow-[0_20px_55px_rgba(18,59,53,0.13)] sm:rounded-[24px] sm:p-6">
    <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br from-emerald-100/70 to-[#f5ce78]/20 blur-3xl" />
    <div className="relative flex h-[76px] shrink-0 items-start justify-between gap-1.5 sm:h-[88px] sm:gap-3">
      <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#dce8df] bg-gradient-to-br from-[#edf6f0] to-white p-1 shadow-sm sm:h-[76px] sm:w-[76px] sm:rounded-2xl sm:p-2">
        <ProductLogo name={product.name} slug={product.slug} logo={product.logo} priority={priority} />
      </div>
      <div className="flex max-w-[65%] flex-col items-end gap-1.5">
        {hasDiscount && <span className="rounded-full border border-[#d8e9dc] bg-[#edf6f0] px-2 py-1 text-[9px] font-extrabold text-[#267253] sm:px-3 sm:py-1.5 sm:text-xs">{discountPercent}% OFF</span>}
        {product.badge && <span className="max-w-full break-words rounded-lg border border-[#e8d9ae] bg-[#fbf5e7] px-2 py-1 text-right text-[9px] font-bold leading-3 text-[#806022] sm:rounded-full sm:px-3 sm:py-1.5 sm:text-[11px] sm:leading-4">{product.badge}</span>}
      </div>
    </div>
    <Link href={`/products/${encodeURIComponent(product.slug)}`} className="relative mt-3 block min-h-[104px] shrink-0 sm:mt-5 sm:min-h-[124px]" aria-label={`View ${product.name} product details`}>
      <h3 className="line-clamp-2 min-h-[40px] break-words text-[14px] font-extrabold leading-5 tracking-tight text-[#17372e] group-hover:text-[#267253] sm:min-h-0 sm:text-lg sm:leading-normal">{product.name}</h3>
      <p className="mt-1.5 line-clamp-2 min-h-[36px] text-[11px] leading-[18px] text-slate-500 sm:mt-2 sm:min-h-[48px] sm:text-sm sm:leading-6">{product.shortDescription}</p>
    </Link>
    <div className="relative mt-2 min-h-[104px] shrink-0 sm:mt-3 sm:min-h-[120px]">
      <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400 sm:text-xs">{hasMultiplePlans ? "Starting From" : "Price"}</p>
      {hasDiscount && <p className="mt-1 text-xs font-semibold text-slate-400 line-through sm:text-sm">{formatCurrency(originalPrice!, currency)}</p>}
      <p className={`break-words text-[18px] font-extrabold leading-6 sm:text-2xl ${hasDiscount ? "text-[#267253]" : "text-slate-900"}`}>{lowestPrice !== null ? formatCurrency(lowestPrice, currency) : "See Details"}</p>
      {hasMultiplePlans && <span className="mt-2 inline-flex rounded-full border border-[#dce8df] bg-[#edf6f0] px-2 py-1 text-[9px] font-semibold text-[#267253] sm:mt-3 sm:px-3 sm:py-1.5 sm:text-xs">{product.plans.length} Plans Available</span>}
    </div>
    <div className="relative mt-auto grid shrink-0 grid-cols-1 gap-2 pt-3 sm:pt-5">
      <Link href={`/products/${encodeURIComponent(product.slug)}`} className="flex min-h-[40px] items-center justify-center rounded-lg border border-[#123b32] px-2 text-[11px] font-bold text-[#123b32] hover:bg-[#edf6f0] sm:min-h-[42px] sm:text-sm">View Details</Link>
      {validPlans.length > 1 ? <label className="relative block">
        <span className="sr-only">Choose {product.name} plan</span>
        <select
          value={selectedPlan?.id || ""}
          onChange={(event) => setSelectedPlanId(event.target.value)}
          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-700 outline-none focus:border-blue-500 sm:text-sm"
        >
          {validPlans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} · {formatCurrency(plan.numericPrice, currency)}</option>)}
        </select>
      </label> : <div aria-hidden="true" className="h-[40px] sm:h-[42px]" />}
      <button type="button" onClick={quickAdd} disabled={!selectedPlan || product.availability === "out-of-stock"} className="flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-2 text-[11px] font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[42px] sm:text-sm">
        {added ? "Added to Basket ✓" : "Add to Basket"}
      </button>
      <span className="flex min-h-[28px] items-center justify-center text-center text-[10px] leading-4 text-slate-500">{hasMultiplePlans ? `Adds ${selectedPlan?.name || "selected plan"}` : "\u00a0"}</span>
    </div>
  </article>;
}

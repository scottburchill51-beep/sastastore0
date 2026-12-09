"use client";

import Link from "next/link";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import type { Product } from "@/types/product";

type ProductPricingPanelProps = {
  productName: string;
  productSlug: string;
  plans: Product["plans"];
  availability: Product["availability"];
  deliveryInfo?: string;
  isLoggedIn: boolean;
};

function getDiscount(priceValue: number, originalPriceValue: number | null | undefined) {
  const price = Number(priceValue);
  const originalPrice = Number(originalPriceValue);
  if (originalPriceValue == null || !Number.isFinite(price) || !Number.isFinite(originalPrice) || price <= 0 || originalPrice <= price) return null;
  return {
    originalPrice,
    savings: originalPrice - price,
    percent: Math.round(((originalPrice - price) / originalPrice) * 100),
  };
}

export function ProductPricingPanel({
  productName,
  productSlug,
  plans,
  availability,
  deliveryInfo,
  isLoggedIn,
}: ProductPricingPanelProps) {
  const { formatMoney } = useCurrency();
  const isOutOfStock = availability === "out-of-stock";

  return (
    <div className="min-w-0">
      <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-xl shadow-blue-100/30 sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-blue-600">Plans & Pricing</p>
        <h2 className="mt-3 text-3xl font-extrabold">Choose Your Plan</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">Review the plan duration, price and applicable conditions before checkout.</p>

        {plans.length > 0 ? (
          <div className="mt-8 space-y-4">
            {plans.map((plan) => {
              const discount = getDiscount(Number(plan.price), plan.originalPrice);
              const planUnavailable = plan.available === false || isOutOfStock;
              const checkoutPath = `/checkout?product=${encodeURIComponent(productSlug)}&plan=${encodeURIComponent(String(plan.id))}`;
              const buyNowHref = isLoggedIn ? checkoutPath : `/login?next=${encodeURIComponent(checkoutPath)}`;

              return (
                <article key={plan.id} className="overflow-hidden rounded-2xl border border-blue-100 bg-[#F8FBFF] p-5 transition hover:border-blue-300 hover:shadow-md sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-extrabold">{plan.name}</h3>
                      {plan.duration && <p className="mt-2 text-sm text-slate-500">{plan.duration}</p>}
                      {plan.warranty && <p className="mt-2 text-xs font-semibold text-emerald-700">Warranty: {plan.warranty}</p>}
                      {plan.details?.length ? <ul className="mt-3 space-y-1 text-xs leading-5 text-slate-600">{plan.details.map((detail) => <li key={detail}>• {detail}</li>)}</ul> : null}
                      {discount && <span className="mt-3 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">{discount.percent}% OFF</span>}
                    </div>
                    <div className="text-right">
                      {discount && <p className="text-xs text-slate-400 line-through">{formatMoney(discount.originalPrice)}</p>}
                      <p className="mt-1 text-2xl font-extrabold text-blue-600">{formatMoney(Number(plan.price))}</p>
                    </div>
                  </div>

                  {discount && <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3"><p className="text-sm font-bold text-emerald-700">You save {formatMoney(discount.savings)}</p></div>}

                  {planUnavailable ? (
                    <div className="mt-6 flex min-h-12 items-center justify-center rounded-xl bg-slate-200 px-5 py-3 text-sm font-bold text-slate-600">Currently Unavailable</div>
                  ) : (
                    <Link href={buyNowHref} className="mt-6 flex min-h-12 items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-blue-700">
                      Buy Now <span aria-hidden="true">→</span>
                    </Link>
                  )}

                  {!planUnavailable && <p className="mt-3 text-center text-xs text-slate-500">{isLoggedIn ? "Continue to checkout" : "Sign in to complete your purchase"}</p>}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50 p-6 text-center"><p className="text-sm font-semibold text-slate-700">No plans are currently listed.</p></div>
        )}

        <div className="mt-8 border-t border-blue-100 pt-7">
          <h3 className="text-lg font-extrabold">Delivery Information</h3>
          <p className="mt-3 whitespace-pre-line text-sm leading-8 text-slate-600">{deliveryInfo || "Digital delivery or activation is arranged after payment verification. Timing depends on the product."}</p>
        </div>

        <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
          <h3 className="font-extrabold text-emerald-900">Need Help Choosing?</h3>
          <p className="mt-2 text-sm leading-7 text-emerald-800">Contact our team if you have questions about plans, compatibility or delivery.</p>
          <Link href="/contact" className="mt-4 inline-flex text-sm font-extrabold text-emerald-800 underline underline-offset-4">Contact Support →</Link>
        </div>
      </section>
    </div>
  );
}

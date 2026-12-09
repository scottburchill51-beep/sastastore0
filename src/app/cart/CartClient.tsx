"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useBasket } from "@/components/cart/BasketProvider";
import { formatUsdOnly } from "@/lib/currency";
import { useCurrency } from "@/components/currency/CurrencyProvider";

type CreatedOrder = { id: string; trackingId: string };

function money(value: number) {
  return new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 }).format(value);
}

export default function CartClient({ email }: { email: string }) {
  const { items, setQuantity, removeItem, clear } = useBasket();
  const { formatMoney } = useCurrency();
  const [coupon, setCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponCopied, setCouponCopied] = useState(false);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [countryCode, setCountryCode] = useState("+92");
  const [method, setMethod] = useState<"sadapay" | "bank_transfer" | "binance">("sadapay");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const requestId = useRef<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const eligible = couponApplied && coupon.trim().toUpperCase() === "SASTASALE" && subtotal >= 3000;
  const discount = eligible ? Math.round(subtotal * 0.05 * 100) / 100 : 0;
  const total = subtotal - discount;

  async function copyCoupon() {
    try {
      await navigator.clipboard.writeText("SASTASALE");
      setCouponCopied(true);
      window.setTimeout(() => setCouponCopied(false), 2000);
    } catch {
      setCouponMessage("Please select and copy SASTASALE manually.");
    }
  }

  function applyCoupon() {
    if (coupon.trim().toUpperCase() !== "SASTASALE") {
      setCouponApplied(false);
      setCouponMessage("Coupon code not recognised.");
      return;
    }
    if (subtotal < 3000) {
      setCouponApplied(false);
      setCouponMessage(`Add Rs. ${money(3000 - subtotal)} more to unlock 5% off.`);
      return;
    }
    setCoupon("SASTASALE");
    setCouponApplied(true);
    setCouponMessage("SASTASALE applied — 5% discount unlocked.");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !items.length) return;
    if (!receipt || !["image/jpeg", "image/png", "image/webp"].includes(receipt.type) || receipt.size === 0 || receipt.size > 5 * 1024 * 1024) {
      setError("Upload a JPG, PNG or WEBP payment screenshot under 5 MB.");
      return;
    }
    if (reference.trim().length < 4) {
      setError("Enter your payment transaction reference.");
      return;
    }
    setBusy(true); setError("");
    try {
      let id = requestId.current;
      if (!id) {
        try { id = window.sessionStorage.getItem("sastastore-basket-checkout-request"); } catch {}
      }
      if (!id) id = crypto.randomUUID();
      requestId.current = id;
      try { window.sessionStorage.setItem("sastastore-basket-checkout-request", id); } catch {}
      const response = await fetch("/api/orders", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ productSlug, planId, quantity }) => ({ productSlug, planId, quantity })),
          couponCode: couponApplied ? "SASTASALE" : "",
          customerName: name.trim(), whatsappNumber: countryCode + whatsapp.replace(/\D/g, ""),
          paymentMethod: method, checkoutRequestId: id,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.order?.id || !data.order?.trackingId) {
        throw new Error(data.error || "Unable to create your basket order.");
      }
      const created = { id: data.order.id as string, trackingId: data.order.trackingId as string };
      const form = new FormData();
      form.append("orderId", created.id);
      form.append("reference", reference.trim());
      form.append("receipt", receipt);
      const paymentResponse = await fetch("/api/orders/payment", {
        method: "POST", credentials: "same-origin", body: form,
      });
      const paymentData = await paymentResponse.json();
      if (!paymentResponse.ok) throw new Error(paymentData.error || "Order created, but payment proof could not be submitted. Use the tracking ID and contact support.");
      setOrder(created);
      try { window.sessionStorage.removeItem("sastastore-basket-checkout-request"); } catch {}
      requestId.current = null;
      clear();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Checkout failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (order) {
    return <section className="mx-auto mt-10 max-w-2xl rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-sm">
      <div className="text-4xl">✓</div>
      <h2 className="mt-4 text-2xl font-black">Basket order submitted</h2>
      <p className="mt-2 text-sm text-slate-600">Payment proof has been submitted for manual review.</p>
      <p className="mt-6 text-xs font-bold uppercase tracking-widest text-blue-700">Tracking ID</p>
      <p className="mt-2 text-2xl font-black">{order.trackingId}</p>
      <Link className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold text-white" href={`/track?tracking=${encodeURIComponent(order.trackingId)}`}>Track basket order</Link>
    </section>;
  }

  if (!items.length) return <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-10 text-center">
    <h2 className="text-xl font-black">Your basket is empty</h2>
    <p className="mt-2 text-sm text-slate-600">Add products from the catalogue to start a multi-product order.</p>
    <Link href="/products" className="mt-5 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-bold text-white">Browse products</Link>
  </section>;

  return <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_360px]">
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-black">Your basket</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {items.map((item) => <div key={item.productSlug + item.planId} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0"><p className="font-bold">{item.productName}</p><p className="text-sm text-slate-500">{item.planName} · {formatMoney(item.unitPrice)}</p></div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(item.productSlug, item.planId, item.quantity - 1)} className="h-8 w-8 rounded-lg border">−</button>
              <span className="w-6 text-center font-bold">{item.quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(item.productSlug, item.planId, item.quantity + 1)} className="h-8 w-8 rounded-lg border">+</button>
              <button type="button" onClick={() => removeItem(item.productSlug, item.planId)} className="ml-2 text-sm font-semibold text-red-600">Remove</button>
            </div>
          </div>)}
        </div>
      </section>

      <form onSubmit={submit} className="space-y-5">
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-black">Customer details</h2>
          <label className="mt-4 block text-sm font-semibold">Full name<input required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-normal" /></label>
          <label className="mt-4 block text-sm font-semibold">Account email<input readOnly value={email} className="mt-2 w-full rounded-xl border bg-slate-50 px-4 py-3 font-normal" /></label>
          <div className="mt-4"><label className="block text-sm font-semibold">WhatsApp number</label><div className="mt-2 grid grid-cols-[120px_1fr] gap-2"><select aria-label="Country calling code" value={countryCode} onChange={e => setCountryCode(e.target.value)} className="min-w-0 rounded-xl border px-2 py-3 text-sm"><option value="+92">Pakistan +92</option><option value="+971">UAE +971</option><option value="+91">India +91</option><option value="+1">USA/Canada +1</option><option value="+44">UK +44</option><option value="+966">Saudi +966</option><option value="+974">Qatar +974</option><option value="+965">Kuwait +965</option><option value="+968">Oman +968</option><option value="+973">Bahrain +973</option><option value="+880">Bangladesh +880</option><option value="+60">Malaysia +60</option><option value="+61">Australia +61</option></select><input required type="tel" inputMode="numeric" value={whatsapp} onChange={e => setWhatsapp(e.target.value.replace(/\D/g, ""))} placeholder="Phone number" className="min-w-0 rounded-xl border px-4 py-3 font-normal" /></div></div>
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-black">Payment method</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 rounded-xl border p-4"><input type="radio" checked={method === "sadapay"} onChange={() => setMethod("sadapay")} /> SadaPay</label>
            <label className="flex items-center gap-2 rounded-xl border p-4"><input type="radio" checked={method === "bank_transfer"} onChange={() => setMethod("bank_transfer")} /> Bank Transfer</label>
            <label className="flex items-center gap-2 rounded-xl border p-4"><input type="radio" checked={method === "binance"} onChange={() => setMethod("binance")} /> Binance Pay</label>
          </div>
          {method === "binance" ? <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm"><p><strong>Binance ID:</strong> 1083609522</p><p><strong>Account name:</strong> Scott Burchill</p><p><strong>Send:</strong> {formatUsdOnly(total)} USDT</p><p className="mt-2 text-xs text-slate-600">Manual payment review only. No Binance API or automatic verification is connected.</p></div> : <p className="mt-4 text-sm text-slate-600">Use the payment instructions shown in your SastaStore account/payment guide. Pay the discounted PKR total shown below.</p>}
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-black">Payment proof</h2>
          <label className="mt-4 block text-sm font-semibold">Transaction reference<input required minLength={4} maxLength={120} value={reference} onChange={e => setReference(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-normal" /></label>
          <label className="mt-4 block text-sm font-semibold">Payment screenshot<input required type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setReceipt(e.target.files?.[0] || null)} className="mt-2 block w-full rounded-xl border border-dashed p-4 font-normal" /></label>
          <p className="mt-2 text-xs text-slate-500">JPG, PNG or WEBP · Maximum 5 MB</p>
        </section>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-blue-600 px-6 py-4 font-extrabold text-white disabled:opacity-50">{busy ? "Submitting basket..." : `Place order · ${formatMoney(total)}`}</button>
      </form>
    </div>

    <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24">
      <h2 className="text-xl font-black">Order summary</h2>
      <div className="mt-5 flex justify-between text-sm"><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div>
      <div className="mt-2 flex justify-between text-sm"><span>Coupon discount</span><strong className="text-emerald-700">− {formatMoney(discount)}</strong></div>
      <div className="mt-3 border-t pt-4 text-lg font-black flex justify-between"><span>Total</span><span>{formatMoney(total)}</span></div>
      <div className="mt-6 rounded-2xl bg-blue-50 p-4">
        <p className="font-black">Christmas offer</p>
        <div className="mt-1 flex flex-wrap items-center gap-2"><span className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-sm font-extrabold tracking-wide text-blue-800">SASTASALE</span><button type="button" onClick={copyCoupon} className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100">{couponCopied ? "Copied!" : "Copy code"}</button></div>
        <p className="mt-2 text-xs text-slate-600">5% off when the server-verified basket subtotal is at least PKR 3,000. Display rate: 1 USD = PKR 280.</p>
        <div className="mt-3 flex gap-2">
          <input aria-label="Coupon code" value={coupon} onChange={e => { setCoupon(e.target.value.toUpperCase()); setCouponApplied(false); setCouponMessage(""); }} placeholder="SASTASALE" className="min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-sm" />
          <button type="button" onClick={applyCoupon} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white">Apply</button>
        </div>
        {couponMessage && <p className="mt-2 text-xs font-semibold text-blue-800">{couponMessage}</p>}
      </div>
      <p className="mt-5 text-xs leading-5 text-slate-500">The server recalculates every product price and coupon discount before creating your order. Displayed browser totals are estimates until confirmed.</p>
    </aside>
  </div>;
}

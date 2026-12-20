"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useBasket } from "@/components/cart/BasketProvider";

type CreatedOrder = { id: string; trackingId: string };

function money(value: number) {
  return new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 }).format(value);
}

export default function CartClient({ email }: { email: string }) {
  const { items, setQuantity, removeItem, clear } = useBasket();
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [method, setMethod] = useState<"sadapay" | "bank_transfer" | "binance">("sadapay");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [order, setOrder] = useState<CreatedOrder | null>(null);
  const requestId = useRef<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = couponCode === "SASTA10" ? Math.round(subtotal * 0.10 * 100) / 100 : 0;
  const total = Math.max(0, subtotal - discount);
  const transferAmountText = method === "binance"
    ? "$" + (total / 276.31).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "Rs. " + money(total) + " PKR";

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (code !== "SASTA10") {
      setCouponCode("");
      setCouponMessage("Invalid coupon code. Please check and try again.");
      return;
    }
    setCouponCode(code);
    setCouponMessage("SASTA10 applied — 10% discount added.");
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
          couponCode,
          customerName: name.trim(), whatsappNumber: whatsapp.trim(),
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
            <div className="min-w-0"><p className="font-bold">{item.productName}</p><p className="text-sm text-slate-500">{item.planName} · Rs. {money(item.unitPrice)}</p></div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(item.productSlug, item.planId, item.quantity - 1)} className="h-8 w-8 rounded-lg border">−</button>
              <span className="w-6 text-center font-bold">{item.quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(item.productSlug, item.planId, item.quantity + 1)} className="h-8 w-8 rounded-lg border">+</button>
              <button type="button" onClick={() => removeItem(item.productSlug, item.planId)} className="ml-2 text-sm font-semibold text-red-600">Remove</button>
            </div>
          </div>)}
        </div>
      </section>

      <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold">Have a Coupon / Promo Code?</h2>
        <p className="mt-1 text-sm text-slate-500">Enter your code to save on this order.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input aria-label="Coupon code" value={couponInput} onChange={e => setCouponInput(e.target.value)} placeholder="Enter coupon code (e.g. SASTA10)" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 uppercase" />
          <button type="button" onClick={applyCoupon} className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700">Apply Coupon</button>
        </div>
        {couponMessage && <p role="status" className={`mt-3 text-sm font-semibold ${couponCode ? "text-emerald-700" : "text-red-600"}`}>{couponMessage}</p>}
        {couponCode && <button type="button" onClick={() => { setCouponCode(""); setCouponMessage("Coupon removed."); }} className="mt-2 text-sm font-semibold text-blue-700 underline">Remove coupon</button>}
      </section>

      <form onSubmit={submit} className="space-y-5">
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-black">Customer details</h2>
          <label className="mt-4 block text-sm font-semibold">Full name<input required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-normal" /></label>
          <label className="mt-4 block text-sm font-semibold">Account email<input readOnly value={email} className="mt-2 w-full rounded-xl border bg-slate-50 px-4 py-3 font-normal" /></label>
          <label className="mt-4 block text-sm font-semibold">WhatsApp number<input required type="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="03XXXXXXXXX" className="mt-2 w-full rounded-xl border px-4 py-3 font-normal" /></label>
        </section>
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-blue-700">Step 1 · Choose how to pay</p>
            <h2 className="mt-2 text-2xl font-black">Select Payment Method</h2>
            <p className="mt-1 text-sm text-slate-500">Select a method to view the account details.</p>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
            {([
              ["sadapay", "SadaPay", "Mobile wallet"],
              ["bank_transfer", "UBL Bank", "Bank transfer"],
              ["binance", "Binance Pay", "Crypto payment"],
            ] as const).map(([value, label, hint]) => <label key={value} className={`relative flex min-h-20 cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 ${method === value ? "border-blue-600 bg-blue-50" : "border-slate-200"}`}>
              <input type="radio" name="basketPaymentMethod" checked={method === value} onChange={() => setMethod(value)} className="accent-blue-600" />
              <span><strong className="block text-sm">{label}</strong><small className="text-slate-500">{hint}</small></span>
              {method === value && <span className="absolute right-2 top-2 text-[9px] font-black text-blue-700">SELECTED</span>}
            </label>)}
          </div>
          <div className="mx-4 mb-5 rounded-3xl border border-emerald-200 bg-[#f3fff8] p-4 sm:mx-5 sm:p-5">
            <div className="rounded-2xl border border-emerald-200 bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">Exact amount to transfer</p>
              <p className="mt-2 text-3xl font-black text-emerald-700">{transferAmountText}</p>
              <button type="button" onClick={() => navigator.clipboard.writeText(method === "binance" ? (total / 276.31).toFixed(2) : money(total))} className="mt-3 w-full rounded-xl bg-emerald-600 px-4 py-3 font-extrabold text-white">Copy Amount</button>
            </div>
            <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">Account holder title</p>
              <p className="mt-2 text-xl font-black">{method === "binance" ? "Scott Burchill" : "Shaloom Victor"}</p>
            </div>
            {method === "sadapay" && <div className="mt-3 rounded-2xl bg-slate-950 p-4 text-white"><p className="text-xs font-bold uppercase tracking-wider text-blue-200">SadaPay number</p><p className="mt-2 text-2xl font-black">03462195461</p><button type="button" onClick={() => navigator.clipboard.writeText("03462195461")} className="mt-3 rounded-lg border border-white/20 px-3 py-2 text-sm font-bold">Copy Number</button></div>}
            {method === "bank_transfer" && <><div className="mt-3 rounded-2xl bg-slate-950 p-4 text-white"><p className="text-xs font-bold uppercase tracking-wider text-blue-200">UBL IBAN</p><p className="mt-2 break-all text-lg font-black">PK39UNIL0109000330140654</p><button type="button" onClick={() => navigator.clipboard.writeText("PK39UNIL0109000330140654")} className="mt-3 rounded-lg border border-white/20 px-3 py-2 text-sm font-bold">Copy IBAN</button></div><div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Account number</p><p className="mt-2 text-xl font-black">1936330140654</p><button type="button" onClick={() => navigator.clipboard.writeText("1936330140654")} className="mt-3 rounded-lg border px-3 py-2 text-sm font-bold">Copy Number</button></div></>}
            {method === "binance" && <div className="mt-3 rounded-2xl bg-slate-950 p-4 text-white"><p className="text-xs font-bold uppercase tracking-wider text-blue-200">Binance Pay ID</p><p className="mt-2 text-2xl font-black">1083609522</p><button type="button" onClick={() => navigator.clipboard.writeText("1083609522")} className="mt-3 rounded-lg border border-white/20 px-3 py-2 text-sm font-bold">Copy Pay ID</button></div>}
          </div>
          <p className="px-5 pb-5 text-sm leading-6 text-slate-600">Transfer the exact total above. Then enter your transaction reference and upload your payment screenshot below.</p>
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-black">Payment proof</h2>
          <label className="mt-4 block text-sm font-semibold">Transaction reference<input required minLength={4} maxLength={120} value={reference} onChange={e => setReference(e.target.value)} className="mt-2 w-full rounded-xl border px-4 py-3 font-normal" /></label>
          <label className="mt-4 block text-sm font-semibold">Payment screenshot<input required type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setReceipt(e.target.files?.[0] || null)} className="mt-2 block w-full rounded-xl border border-dashed p-4 font-normal" /></label>
          <p className="mt-2 text-xs text-slate-500">JPG, PNG or WEBP · Maximum 5 MB</p>
        </section>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-blue-600 px-6 py-4 font-extrabold text-white disabled:opacity-50">{busy ? "Submitting basket..." : `Place order · Rs. ${money(total)}`}</button>
      </form>
    </div>

    <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24">
      <h2 className="text-xl font-black">Order summary</h2>
      <div className="mt-5 flex justify-between text-sm"><span>Subtotal</span><strong>Rs. {money(subtotal)}</strong></div>
      {couponCode && <div className="mt-3 flex justify-between text-sm font-semibold text-emerald-700"><span>Promo Discount (SASTA10)</span><span>−Rs. {money(discount)}</span></div>}
      <div className="mt-3 flex justify-between text-sm text-slate-600"><span>Digital Delivery</span><strong className="text-emerald-700">FREE</strong></div>
      <div className="mt-3 border-t pt-4 text-lg font-black flex justify-between"><span>Total Payable</span><span className="text-blue-700">Rs. {money(total)}</span></div>
      <p className="mt-5 text-xs leading-5 text-slate-500">The server recalculates every product price and coupon discount before creating your order. Displayed browser totals are estimates until confirmed.</p>
    </aside>
  </div>;
}


"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";

type PaymentMethod = "sadapay" | "bank_transfer" | "binance";

type Props = {
  productSlug: string;
  productName: string;
  planId: string;
  planName: string;
  amount: number;
  email: string;
  previewMode?: boolean;
};

type Order = {
  id: string;
  trackingId: string;
};

const accounts = {
  sadapay: {
    name: "SadaPay",
    holder: "Shaloom Victor",
    number: "03462195461",
  },
  bank_transfer: {
    name: "UBL Bank Transfer",
    holder: "Shaloom Victor",
    iban: "PK39UNIL0109000330140654",
    number: "1936330140654",
  },
  binance: {
    name: "Binance Pay",
    holder: "Scott Burchill",
    payId: "1083609522",
  },
};

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
      className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function AccountRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-t border-slate-100 py-3">
      <p className="text-xs font-semibold text-slate-500">
        {label}
      </p>

      <div className="mt-1 flex items-center justify-between gap-3">
        <span className="min-w-0 break-all text-sm font-bold text-slate-900">
          {value}
        </span>

        <CopyButton value={value} />
      </div>
    </div>
  );
}

async function readJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function getCheckoutStorageKey(
  email: string,
  productSlug: string,
  planId: string,
  quantity: number,
) {
  return [
    "ss-checkout-v4",
    encodeURIComponent(email.toLowerCase()),
    encodeURIComponent(productSlug),
    encodeURIComponent(planId),
    String(quantity),
  ].join(":");
}

function getCheckoutRequestId(
  storageKey: string,
  requestRef: { current: string | null },
) {
  if (requestRef.current) {
    return requestRef.current;
  }

  try {
    const saved = window.sessionStorage.getItem(storageKey);

    if (
      saved &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        saved,
      )
    ) {
      requestRef.current = saved;
      return saved;
    }
  } catch {
    // Browser storage may be unavailable.
  }

  const requestId = crypto.randomUUID();
  requestRef.current = requestId;

  try {
    window.sessionStorage.setItem(
      storageKey,
      requestId,
    );
  } catch {
    // The in-memory ID still protects
    // repeated submits on this page.
  }

  return requestId;
}

function trackingHref(trackingId: string) {
  return `/track?tracking=${encodeURIComponent(
    trackingId,
  )}`;
}

export default function CheckoutForm({
  productSlug,
  productName,
  planId,
  planName,
  amount,
  email,
  previewMode = false,
}: Props) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [countryCode, setCountryCode] = useState("+92");
  const fullWhatsappNumber = countryCode + whatsapp.replace(/\D/g, "").replace(/^0+/, "");

  const [method, setMethod] =
    useState<PaymentMethod>("sadapay");

  const [reference, setReference] = useState("");

  const [receipt, setReceipt] =
    useState<File | null>(null);

  const [order, setOrder] =
    useState<Order | null>(null);

  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [orderUncertain, setOrderUncertain] =
    useState(false);

  const submitLock = useRef(false);
  const requestIdRef = useRef<string | null>(null);

  const subtotal = amount * quantity;
  const discount = couponCode === "SASTA10"
    ? Math.round(subtotal * 0.10 * 100) / 100
    : 0;
  const payableAmount = Math.max(0, subtotal - discount);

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

  const storageKey = getCheckoutStorageKey(
    email,
    productSlug,
    planId,
    quantity,
  );

  const amountText = subtotal.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const payableAmountText = payableAmount.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const transferAmountText = method === "binance"
    ? "$" + (payableAmount / 276.31).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "Rs. " + payableAmountText + " PKR";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (previewMode) {
      setError("This is a preview. Order submission is disabled until the live release is approved.");
      return;
    }

    if (
      submitLock.current ||
      busy ||
      complete
    ) {
      return;
    }

    if (!receipt) {
      setError(
        "Please attach your payment screenshot.",
      );
      return;
    }

    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(receipt.type) ||
      receipt.size === 0 ||
      receipt.size > 5 * 1024 * 1024
    ) {
      setError(
        "Upload JPG, PNG or WEBP under 5 MB.",
      );
      return;
    }

    if (reference.trim().length < 4) {
      setError(
        "Enter a valid payment transaction reference.",
      );
      return;
    }

    submitLock.current = true;
    setBusy(true);
    setError("");
    setOrderUncertain(false);

    let activeOrder = order;

    try {
      // STEP 1:
      // Reuse the same unique checkout request ID,
      // including after a page refresh.
      if (!activeOrder) {
        const checkoutRequestId =
          getCheckoutRequestId(
            storageKey,
            requestIdRef,
          );

        let response: Response;

        try {
          response = await fetch("/api/orders", {
            method: "POST",
            credentials: "same-origin",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              items: [{ productSlug, planId, quantity }],
              couponCode,
              customerName: name.trim(),
              whatsappNumber: fullWhatsappNumber,
              paymentMethod: method,
              checkoutRequestId,
            }),
          });
        } catch {
          setOrderUncertain(true);

          throw new Error(
            "Connection interrupted. Your order may already exist. Check My Account before retrying.",
          );
        }

        const data = await readJson(response);

        if (!response.ok) {
          // A 4xx response is a confirmed validation/business-rule rejection,
          // not an uncertain order. Only server failures need order-status checks.
          if (response.status >= 500) {
            setOrderUncertain(true);
          }

          throw new Error(
            data?.error ||
              "Unable to confirm order. Check My Account before retrying.",
          );
        }

        const newOrder = data?.order;

        if (
          !newOrder ||
          typeof newOrder.id !== "string" ||
          typeof newOrder.trackingId !== "string" ||
          !newOrder.id ||
          !newOrder.trackingId
        ) {
          setOrderUncertain(true);

          throw new Error(
            "Order confirmation unavailable. Please check My Account.",
          );
        }

        activeOrder = {
          id: newOrder.id,
          trackingId: newOrder.trackingId,
        };

        setOrder(activeOrder);
      }

      // STEP 2:
      // Attach payment evidence to this order.
      const form = new FormData();

      form.append("orderId", activeOrder.id);
      form.append("reference", reference.trim());
      form.append("receipt", receipt);

      let response: Response;

      try {
        response = await fetch(
          "/api/orders/payment",
          {
            method: "POST",
            credentials: "same-origin",
            body: form,
          },
        );
      } catch {
        throw new Error(
          "Payment submission connection interrupted. Check My Account before retrying the screenshot.",
        );
      }

      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Payment submission could not be confirmed. Check My Account before retrying.",
        );
      }

      // Payment submitted for admin review.
      // Does not approve or activate subscription.
      setComplete(true);

      // Clear the request ID only after
      // payment submission is confirmed.
      requestIdRef.current = null;

      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // Session storage is optional.
      }

      setError("");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong.",
      );
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  }

  // PAYMENT CONFIRMATION SCREEN
  // Includes direct tracking link.
  if (complete && order) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700">
          ✓
        </div>

        <h2 className="mt-5 text-3xl font-extrabold text-slate-900">
          Payment Submitted!
        </h2>

        <p className="mt-3 text-slate-600">
          We received your payment screenshot.
          Our team will verify it before
          approving your order.
        </p>

        <div className="mt-7 rounded-2xl bg-blue-50 p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Your Tracking ID
          </p>

          <p className="mt-2 break-all text-2xl font-extrabold text-slate-900">
            {order.trackingId}
          </p>

          <div className="mt-3">
            <CopyButton value={order.trackingId} />
          </div>

          <p className="mt-4 text-sm font-semibold text-amber-700">
            Status: Payment Under Review
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={trackingHref(order.trackingId)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-extrabold text-white shadow-sm transition hover:bg-blue-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="3" />
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
            </svg>

            Track Your Order
          </Link>

          <Link
            href="/account"
            className="inline-flex items-center justify-center rounded-xl border border-blue-200 bg-white px-6 py-3 font-bold text-blue-700 transition hover:bg-blue-50"
          >
            View My Account
          </Link>
        </div>

        <p className="mt-5 text-xs leading-6 text-slate-500">
          You can check your order status anytime
          from the Track Order page or My Account.
          Payment approval is subject to verification.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7"
    >
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-9">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700">SASTASTORE  /  SECURE CHECKOUT</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Complete your order</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Choose a payment method, then add your details and payment proof.</p>
        </div>
        <div className="mt-5 rounded-2xl bg-slate-950 px-6 py-5 text-white sm:mt-0 sm:min-w-56">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-200">TOTAL TO PAY</p>
          <p className="mt-1 text-3xl font-extrabold text-white">Rs. {payableAmountText}</p>
        </div>
      </div>
      <div className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">
      <div className="space-y-7">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-extrabold text-slate-950">Quantity</h2>
          <p className="mt-1 text-sm text-slate-500">Choose how many units of this plan you want to order (up to 10).</p>
          <div className="mt-4 inline-flex items-center gap-4 rounded-xl border border-slate-200 p-2">
            <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1 || Boolean(order) || busy} onClick={() => setQuantity(value => Math.max(1, value - 1))} className="h-10 w-10 rounded-lg border border-slate-200 text-xl font-bold disabled:opacity-40">−</button>
            <span className="min-w-8 text-center text-lg font-extrabold">{quantity}</span>
            <button type="button" aria-label="Increase quantity" disabled={quantity >= 10 || Boolean(order) || busy} onClick={() => setQuantity(value => Math.min(10, value + 1))} className="h-10 w-10 rounded-lg border border-slate-200 text-xl font-bold disabled:opacity-40">+</button>
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">{productName} · {planName} · Rs. {amount.toLocaleString("en-PK")} each</p>
        </section>

        <section className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-extrabold text-slate-950">Have a Coupon / Promo Code?</h2>
          <p className="mt-1 text-sm text-slate-500">Enter SASTA10 to get 10% off this order.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input aria-label="Coupon code" value={couponInput} onChange={event => setCouponInput(event.target.value)} placeholder="Enter coupon code" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 uppercase" />
            <button type="button" onClick={applyCoupon} className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700">Apply Coupon</button>
          </div>
          {couponMessage && <p role="status" className={`mt-3 text-sm font-semibold ${couponCode ? "text-emerald-700" : "text-red-600"}`}>{couponMessage}</p>}
          {couponCode && <button type="button" onClick={() => { setCouponCode(""); setCouponMessage("Coupon removed."); }} className="mt-2 text-sm font-semibold text-blue-700 underline">Remove coupon</button>}
          <div className="mt-4 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><strong>Rs. {amountText}</strong></div>
            {couponCode && <div className="mt-2 flex justify-between font-semibold text-emerald-700"><span>Promo Discount (SASTA10)</span><span>−Rs. {discount.toLocaleString("en-PK", { maximumFractionDigits: 2 })}</span></div>}
            <div className="mt-3 flex justify-between text-base font-black"><span>Total Payable</span><span className="text-blue-700">Rs. {payableAmountText}</span></div>
          </div>
        </section>

        {/* Payment method */}
        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-blue-700">Step 1 · Choose how to pay</p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">Select Payment Method</h2>
            <p className="mt-1 text-sm text-slate-500">Choose a method below to see the exact account details.</p>
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
            {([
              ["sadapay", "SadaPay", "Mobile wallet"],
              ["bank_transfer", "UBL Bank", "Bank transfer"],
              ["binance", "Binance Pay", "Crypto payment"],
            ] as const).map(([value, label, hint]) => (
              <label key={value} className={`relative flex min-h-[86px] cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition-all ${method === value ? "border-blue-600 bg-blue-50 shadow-sm" : "border-slate-200 bg-white hover:border-blue-200"}`}>
                <input type="radio" name="paymentMethod" value={value} checked={method === value} disabled={Boolean(order) || busy} onChange={() => setMethod(value)} className="h-4 w-4 shrink-0 accent-blue-600" />
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-slate-950">{label}</span>
                  <span className="mt-1 block text-xs text-slate-500">{hint}</span>
                </span>
                {method === value && <span className="absolute right-3 top-3 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">SELECTED</span>}
              </label>
            ))}
          </div>

          <div className="mx-4 mb-5 overflow-hidden rounded-[24px] border border-emerald-200 bg-[#f3fff8] sm:mx-6 sm:mb-7">
            <div className="flex items-center gap-4 border-b border-emerald-100 px-5 py-5 sm:px-7">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-lg font-black text-white">
                {method === "sadapay" ? "S" : method === "bank_transfer" ? "UBL" : "B"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Transfer payment to</p>
                <h3 className="mt-1 text-xl font-extrabold text-slate-950">{accounts[method].name}</h3>
                <p className="mt-1 text-xs text-slate-600">{method === "sadapay" ? "Send using SadaPay or supported wallet transfer." : method === "bank_transfer" ? "Send using UBL, Raast or your banking app." : "Use Binance Pay and the Pay ID below."}</p>
              </div>
              <span className="hidden rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-emerald-700 sm:inline-flex">✓ Verified details</span>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <div className="rounded-2xl border border-emerald-200 bg-white p-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-slate-500">Exact amount to transfer</p>
                <p className="mt-2 text-3xl font-black tracking-tight text-emerald-700">{transferAmountText}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Account holder title</p>
                <p className="mt-2 text-xl font-extrabold text-slate-950">{accounts[method].holder}</p>
              </div>

              {method === "sadapay" && (
                <div className="rounded-2xl bg-slate-950 p-5 text-white">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-blue-200">SadaPay / Mobile wallet number</p>
                  <p className="mt-2 break-all text-2xl font-black tracking-wide">{accounts.sadapay.number}</p>
                  <div className="mt-4"><CopyButton value={accounts.sadapay.number} /></div>
                </div>
              )}
              {method === "bank_transfer" && (
                <>
                  <div className="rounded-2xl bg-slate-950 p-5 text-white">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-blue-200">UBL IBAN</p>
                    <p className="mt-2 break-all text-xl font-black tracking-wide">{accounts.bank_transfer.iban}</p>
                    <div className="mt-4"><CopyButton value={accounts.bank_transfer.iban} /></div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Account number</p>
                    <p className="mt-2 break-all text-xl font-black text-slate-950">{accounts.bank_transfer.number}</p>
                    <div className="mt-3"><CopyButton value={accounts.bank_transfer.number} /></div>
                  </div>
                </>
              )}
              {method === "binance" && (
                <div className="rounded-2xl bg-slate-950 p-5 text-white">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-blue-200">Binance Pay ID</p>
                  <p className="mt-2 break-all text-2xl font-black tracking-wide">{accounts.binance.payId}</p>
                  <div className="mt-4"><CopyButton value={accounts.binance.payId} /></div>
                </div>
              )}
            </div>
          </div>
          <p className="px-5 pb-5 text-sm leading-6 text-slate-600 sm:px-7">Transfer the exact amount shown above. After payment, enter your transaction reference and upload the payment screenshot in the next step. Please verify the account details before sending.</p>
        </section>

        {/* Customer details */}
        <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-extrabold">
            2. Your Details
          </h2>

          <div className="mt-6 space-y-6">
            <label className="block">
              <span className="text-sm font-semibold">
                Full Name
              </span>

              <input
                required
                minLength={2}
                maxLength={120}
                disabled={Boolean(order) || busy}
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="Your full name"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-50"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold">
                Email Address
              </span>

              <input
                readOnly
                value={email}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
              />

              <span className="mt-1 block text-xs text-slate-500">
                Verified account email
              </span>
            </label>

            <label className="block">
              <span className="text-sm font-semibold">
                WhatsApp Number
              </span>

              <div className="mt-2 grid grid-cols-[125px_1fr] gap-2">
                <select aria-label="Country calling code" value={countryCode} disabled={Boolean(order) || busy} onChange={(e) => setCountryCode(e.target.value)} className="min-w-0 rounded-xl border border-slate-200 bg-white px-2 py-3 text-sm outline-none focus:border-blue-500">
                  <option value="+92">Pakistan +92</option>
                  <option value="+971">UAE +971</option>
                  <option value="+44">UK +44</option>
                  <option value="+1">US/Canada +1</option>
                  <option value="+966">Saudi +966</option>
                  <option value="+61">Australia +61</option>
                </select>
                <input type="tel" inputMode="numeric" required minLength={7} maxLength={15} pattern="[0-9]{7,15}" disabled={Boolean(order) || busy} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ""))} placeholder="Mobile number" className="min-w-0 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-50" />
              </div>
              <span className="mt-1 block text-xs text-slate-500">Enter the number without the country code or leading zero.</span>
            </label>
          </div>
        </section>

        {/* Payment proof */}
        <section className="rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-extrabold">
            2. Submit Payment Proof
          </h2>

          <div className="mt-6 space-y-5">
            <label className="block">
              <span className="text-sm font-semibold">
                Transaction ID / Reference
              </span>

              <input
                required
                minLength={4}
                maxLength={120}
                disabled={busy}
                value={reference}
                onChange={(e) =>
                  setReference(e.target.value)
                }
                placeholder="Enter payment transaction ID"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold">
                Payment Screenshot
              </span>

              <input
                type="file"
                required={!receipt}
                disabled={busy}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  setReceipt(
                    e.target.files?.[0] || null,
                  )
                }
                className="mt-2 block w-full rounded-xl border border-dashed border-blue-200 bg-blue-50 p-4 text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:font-semibold file:text-white"
              />

              <span className="mt-2 block text-xs text-slate-500">
                JPG, PNG or WEBP. Maximum 5 MB.
              </span>
            </label>
          </div>
        </section>
      </div>

      {/* Order summary */}
      <aside className="self-start rounded-[26px] border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <h2 className="text-xl font-extrabold">
          Order Summary
        </h2>

        <div className="mt-5 space-y-5">
          <div>
            <p className="text-xs text-slate-500">
              Product
            </p>

            <p className="mt-1 font-bold">
              {productName}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Selected Plan
            </p>

            <p className="mt-1 font-semibold">
              {planName}
            </p>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <p className="text-sm font-semibold text-slate-500">Total Payable</p>
            <p className="mt-2 text-3xl font-extrabold text-blue-600">
              PKR {payableAmountText}
            </p>
            <p className="mt-2 text-xs text-slate-500">Pay this exact amount using your selected payment method.</p>
          </div>
        </div>

        {order && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-xs font-bold text-amber-800">
              Order Created — Payment Pending
            </p>

            <p className="mt-2 break-all text-sm font-bold text-slate-900">
              {order.trackingId}
            </p>

            <p className="mt-2 text-xs text-amber-800">
              If upload failed, retry using
              this same order. Do not pay twice.
            </p>
          </div>
        )}

        {orderUncertain && !order && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4"
          >
            <p className="text-sm font-bold text-amber-900">
              Check Your Order Status
            </p>

            <p className="mt-2 text-sm text-amber-800">
              We could not confirm the result
              of your checkout. Please check
              My Account. The same checkout
              request ID is preserved for a
              safe retry after verification.
            </p>

            <Link
              href="/account"
              className="mt-3 inline-flex rounded-lg bg-amber-900 px-4 py-2 text-sm font-bold text-white hover:bg-amber-950"
            >
              Check My Orders
            </Link>
          </div>
        )}

        {previewMode && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
            Preview mode: payment instructions and checkout layout can be reviewed, but no orders will be submitted.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={
            busy ||
            complete ||
            orderUncertain ||
            previewMode
          }
          className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-4 font-extrabold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy
            ? "Processing..."
            : orderUncertain
              ? "Check My Orders First"
              : order
                ? "Retry Payment Proof Upload"
                : "Submit Order & Payment"}
        </button>

        <p className="mt-4 text-center text-xs leading-5 text-slate-500">
          Your payment must be verified by
          the SastaStore team before order
          approval.
        </p>
      </aside>
      </div>
    </form>
  );
}

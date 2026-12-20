
import { NextRequest, NextResponse } from "next/server";
import { backend, getSession } from "@/lib/store-backend";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const maxBytes = 5 * 1024 * 1024;

type ConfirmationOrder = {
  id: string;
  tracking_id: string;
  customer_name: string;
  customer_email: string;
  product_name: string;
  plan_name: string;
  amount_pkr: number | string;
  payment_method: string;
};

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

function paymentMethodLabel(method: string) {
  if (method === "sadapay") return "SadaPay";
  if (method === "binance") return "Binance Pay";
  if (method === "jazzcash") return "JazzCash";
  if (method === "easypaisa") return "Easypaisa";
  return "Bank Transfer";
}

async function sendCustomerOrderConfirmation(
  order: ConfirmationOrder,
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("Resend email configuration missing");
  if (!order.customer_email) throw new Error("Customer email is missing");

  const trackingUrl =
    `https://www.sastastore.store/track?tracking=${encodeURIComponent(order.tracking_id)}`;
  const whatsappUrl = "https://wa.me/923234320196";
  const amount = new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 2,
  }).format(Number(order.amount_pkr));

  const name = escapeHtml(order.customer_name || "Customer");
  const trackingId = escapeHtml(order.tracking_id);
  const product = escapeHtml(order.product_name);
  const plan = escapeHtml(order.plan_name);
  const method = escapeHtml(paymentMethodLabel(order.payment_method));

  const text = [
    "SASTASTORE ORDER CONFIRMATION",
    "",
    `Hello ${order.customer_name},`,
    "",
    "Thanks for shopping with SastaStore. We have received your order and your payment details are under verification.",
    "",
    "Processing Time: 15 to 60 minutes",
    "",
    `Order ID: ${order.tracking_id}`,
    `Tool / Subscription: ${order.product_name}`,
    `Package / Duration: ${order.plan_name}`,
    `Total Amount: Rs. ${amount} PKR (${paymentMethodLabel(order.payment_method)})`,
    "Status: Pending Verification",
    "",
    `Track your order: ${trackingUrl}`,
    `WhatsApp Support: ${whatsappUrl}`,
  ].join("\n");

  const html = `
    <div style="margin:0;padding:32px 12px;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#172033">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e5eaf2;border-radius:18px;overflow:hidden">
        <div style="padding:28px 30px;background:#155eef;color:#ffffff">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:1.5px">SASTASTORE</p>
          <h1 style="margin:0;font-size:24px;line-height:1.3">Order Confirmation</h1>
          <p style="margin:10px 0 0;color:#e7efff;font-size:14px">Thanks for shopping with SastaStore!</p>
        </div>
        <div style="padding:28px 30px">
          <p style="margin:0 0 14px;font-size:15px">Hello ${name},</p>
          <p style="margin:0;color:#526078;font-size:14px;line-height:1.7">We have received your order and your payment details are now awaiting verification. We will update you when your order status changes.</p>
          <div style="margin:22px 0;padding:16px 18px;border-radius:12px;background:#fff8e8;border:1px solid #f5dfad">
            <p style="margin:0;color:#8a5a00;font-size:14px;font-weight:700">Processing time: 15 to 60 minutes</p>
            <p style="margin:6px 0 0;color:#806b48;font-size:12px;line-height:1.5">This is an estimated processing window after payment submission. Timing may vary during busy periods.</p>
          </div>
          <h2 style="margin:26px 0 12px;font-size:17px">Order Summary</h2>
          <table role="presentation" style="width:100%;border-collapse:collapse;font-size:13px">
            <tr><td style="padding:10px 0;color:#68758a;border-bottom:1px solid #edf0f5">Order ID</td><td style="padding:10px 0;text-align:right;font-weight:700;border-bottom:1px solid #edf0f5">${trackingId}</td></tr>
            <tr><td style="padding:10px 0;color:#68758a;border-bottom:1px solid #edf0f5">Tool / Subscription</td><td style="padding:10px 0;text-align:right;font-weight:700;border-bottom:1px solid #edf0f5">${product}</td></tr>
            <tr><td style="padding:10px 0;color:#68758a;border-bottom:1px solid #edf0f5">Package / Duration</td><td style="padding:10px 0;text-align:right;font-weight:700;border-bottom:1px solid #edf0f5">${plan}</td></tr>
            <tr><td style="padding:10px 0;color:#68758a;border-bottom:1px solid #edf0f5">Payment Method</td><td style="padding:10px 0;text-align:right;font-weight:700;border-bottom:1px solid #edf0f5">${method}</td></tr>
            <tr><td style="padding:12px 0;color:#68758a">Total Amount</td><td style="padding:12px 0;text-align:right;font-size:16px;font-weight:800">Rs. ${amount} PKR</td></tr>
          </table>
          <div style="margin:18px 0 24px;padding:13px 16px;border-radius:10px;background:#fff7ed;color:#9a4d0b;font-size:13px;font-weight:700">Status: Pending Verification</div>
          <a href="${trackingUrl}" style="display:block;padding:14px 18px;border-radius:10px;background:#155eef;color:#ffffff;text-align:center;text-decoration:none;font-size:14px;font-weight:700">Track Your Order</a>
          <p style="margin:22px 0 8px;color:#526078;font-size:13px;line-height:1.6">Need help? Contact our support team on WhatsApp.</p>
          <a href="${whatsappUrl}" style="color:#155eef;font-size:14px;font-weight:700;text-decoration:none">SastaStore WhatsApp Support</a>
        </div>
        <div style="padding:18px 30px;background:#f8fafc;border-top:1px solid #edf0f5;color:#8792a5;font-size:11px;text-align:center">SastaStore · Premium Digital Tools at Sasta Prices</div>
      </div>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `sastastore-customer-order-confirmation-${order.id}`,
    },
    body: JSON.stringify({
      from: "SastaStore <orders@sastastore.store>",
      to: [order.customer_email],
      subject: `SastaStore Order Confirmation — ${order.tracking_id}`,
      text,
      html,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Customer confirmation email failed (${response.status}): ${await response.text()}`);
  }
}


const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function fail(message: string, status = 400) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

export async function POST(request: NextRequest) {
  try {
    const { user, token } = await getSession();

    if (!user || !token) {
      return fail("Please sign in.", 401);
    }

    const form = await request.formData();

    const orderId = form.get("orderId");
    const reference = form.get("reference");
    const file = form.get("receipt");

    if (
      typeof orderId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(orderId)
    ) {
      return fail("Invalid order.");
    }

    if (
      typeof reference !== "string" ||
      (reference.trim().length > 0 && reference.trim().length < 4) ||
      reference.trim().length > 120
    ) {
      return fail("Enter a valid transaction reference or leave it blank.");
    }

    if (!(file instanceof File)) {
      return fail("Please upload a payment screenshot.");
    }

    const extension = allowedTypes[file.type];

    if (!extension) {
      return fail("Only JPG, PNG or WEBP allowed.");
    }

    if (file.size === 0 || file.size > maxBytes) {
      return fail("Screenshot must be under 5 MB.");
    }

    // Confirm the order belongs to this customer
    // and is still waiting for payment.
    const params = new URLSearchParams({
      id: `eq.${orderId}`,
      user_id: `eq.${user.id}`,
      select: "id,order_status,payment_status,tracking_id,customer_name,customer_email,product_name,plan_name,amount_pkr,payment_method",
      limit: "1",
    });

    const orderResponse = await backend(
      `/rest/v1/store_orders?${params}`,
      {},
      token,
    );

    if (!orderResponse.ok) {
      return fail("Unable to verify order.", 500);
    }

    const orders = await orderResponse.json();
    const order = Array.isArray(orders)
      ? orders[0]
      : null;

    if (
      !order ||
      order.order_status !== "pending_payment" ||
      order.payment_status !== "pending"
    ) {
      return fail("This order cannot accept a receipt.");
    }

    const path =
      `${user.id}/${orderId}/` +
      `${crypto.randomUUID()}.${extension}`;

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL;

    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !anonKey) {
      return fail("Payment storage unavailable.", 503);
    }

    const bytes = await file.arrayBuffer();

    // Basic file-signature verification.
    const signature = new Uint8Array(bytes);

    const validJpeg =
      file.type === "image/jpeg" &&
      signature[0] === 0xff &&
      signature[1] === 0xd8 &&
      signature[2] === 0xff;

    const validPng =
      file.type === "image/png" &&
      signature[0] === 0x89 &&
      signature[1] === 0x50 &&
      signature[2] === 0x4e &&
      signature[3] === 0x47;

    const validWebp =
      file.type === "image/webp" &&
      String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...signature.slice(8, 12)) === "WEBP";

    if (!validJpeg && !validPng && !validWebp) {
      return fail("Invalid image file.");
    }

    const uploadResponse = await fetch(
      `${supabaseUrl}/storage/v1/object/store-payment-proofs/${path}`,
      {
        method: "POST",
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${token}`,
          "Content-Type": file.type,
          "Cache-Control": "no-store",
          "x-upsert": "false",
        },
        body: bytes,
        cache: "no-store",
      },
    );

    if (!uploadResponse.ok) {
      console.error(
        "Private receipt upload failed:",
        uploadResponse.status,
        await uploadResponse.text(),
      );
      return fail("Screenshot upload failed.", 500);
    }

    // Update status only through the secure RPC.
    const submission = await backend(
      "/rest/v1/rpc/submit_store_payment",
      {
        method: "POST",
        body: JSON.stringify({
          p_order_id: orderId,
          p_storage_path: path,
          p_payment_reference: reference.trim() || null,
        }),
      },
      token,
    );

    if (!submission.ok) {
      console.error(
        "Payment submission failed:",
        submission.status,
        await submission.text(),
      );

      return fail(
        "Screenshot uploaded, but payment review could not be submitted. Contact support with your tracking ID.",
        500,
      );
    }

    const trackingId = await submission.json();

    // Send the customer a branded confirmation after payment evidence
    // has been accepted and the order has moved into payment review.
    // Email failure must never undo a successfully submitted payment.
    let confirmationEmailSent = false;
    try {
      await sendCustomerOrderConfirmation({
        id: order.id,
        tracking_id: String(trackingId || order.tracking_id),
        customer_name: String(order.customer_name || user.email || "Customer"),
        customer_email: String(order.customer_email || user.email || ""),
        product_name: String(order.product_name || "Your selected product"),
        plan_name: String(order.plan_name || "Selected plan"),
        amount_pkr: order.amount_pkr,
        payment_method: String(order.payment_method || ""),
      });
      confirmationEmailSent = true;
    } catch (emailError) {
      console.error(
        "Customer order confirmation email error:",
        emailError instanceof Error ? emailError.message : "Unknown error",
      );
    }

    return NextResponse.json(
      {
        success: true,
        trackingId,
        paymentStatus: "submitted",
        orderStatus: "payment_review",
        message: "Payment submitted for admin review.",
        confirmationEmailSent,
      },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("Payment route error:", error);
    return fail("Payment submission failed.", 500);
  }
}

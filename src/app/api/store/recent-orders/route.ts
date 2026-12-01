import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json({ orders: [] }, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const params = new URLSearchParams({
      payment_status: "eq.approved",
      select: "product_name,created_at",
      order: "created_at.desc",
      limit: "8",
    });
    const response = await fetch(`${url}/rest/v1/store_orders?${params.toString()}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return NextResponse.json({ orders: [] }, { headers: { "Cache-Control": "no-store" } });
    }
    const rows = await response.json() as Array<{ product_name?: unknown; created_at?: unknown }>;
    const orders = rows
      .filter((row) => typeof row.product_name === "string" && typeof row.created_at === "string")
      .map((row) => ({ productName: row.product_name, createdAt: row.created_at }));
    return NextResponse.json({ orders }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ orders: [] }, { headers: { "Cache-Control": "no-store" } });
  }
}

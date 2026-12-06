import { NextRequest, NextResponse } from "next/server";
import { getSession, isAdmin, backend } from "@/lib/store-backend";
import { products as preparedProducts } from "@/data/products";
import type { Product } from "@/types/product";

async function authorised() {
  const { user, token } = await getSession();
  return user && await isAdmin(user.id, token) ? token : null;
}

export async function GET() {
  const token = await authorised();
  if (!token) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const response = await backend(
    "/rest/v1/store_products?select=slug,payload&order=created_at.asc",
    {},
    token,
  );
  const rows: unknown = await response.json().catch(() => null);
  if (!response.ok || !Array.isArray(rows)) {
    return NextResponse.json(
      { error: "Unable to load products." },
      { status: response.ok ? 502 : response.status },
    );
  }

  // Show the prepared ChatGPT and Netflix plans in preview while keeping the
  // rest of the catalogue sourced from Supabase, so every DB product remains listed.
  if (process.env.VERCEL_ENV === "preview") {
    const preparedBySlug = new Map(
      preparedProducts
        .filter((product) => product.slug === "chatgpt-plus" || product.slug === "netflix")
        .map((product) => [product.slug, product]),
    );
    return NextResponse.json(
      rows.map((row) =>
        row && typeof row === "object" && "slug" in row && typeof row.slug === "string" && preparedBySlug.has(row.slug)
          ? { ...row, payload: preparedBySlug.get(row.slug) }
          : row,
      ),
    );
  }

  return NextResponse.json(rows);
}

export async function POST(request: NextRequest) {
  const token = await authorised();
  if (!token) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // Preview shares the production Supabase catalogue; block writes from preview.
  if (process.env.VERCEL_ENV === "preview") {
    return NextResponse.json(
      { error: "Preview is read-only. Product changes are saved after production release." },
      { status: 403 },
    );
  }

  let product: Product;
  try {
    product = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (
    !product.name ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug || "") ||
    !Array.isArray(product.plans) ||
    product.plans.some((plan) =>
      !plan.name ||
      !Number.isFinite(plan.price) ||
      plan.price < 0 ||
      (plan.available !== undefined && typeof plan.available !== "boolean")
    ) ||
    !product.category
  ) {
    return NextResponse.json({ error: "Invalid product details" }, { status: 400 });
  }

  const response = await backend(
    "/rest/v1/store_products?on_conflict=slug",
    {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ slug: product.slug, payload: product }),
    },
    token,
  );
  const data = await response.json().catch(() => ({}));
  return NextResponse.json(data, { status: response.status });
}

export async function DELETE(request: NextRequest) {
  const token = await authorised();
  if (!token) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // Prevent accidental deletion of live products from a preview deployment.
  if (process.env.VERCEL_ENV === "preview") {
    return NextResponse.json(
      { error: "Preview is read-only. Product changes are saved after production release." },
      { status: 403 },
    );
  }

  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  const response = await backend(
    `/rest/v1/store_products?slug=eq.${slug}`,
    { method: "DELETE" },
    token,
  );
  return NextResponse.json({ ok: response.ok }, { status: response.ok ? 200 : response.status });
}

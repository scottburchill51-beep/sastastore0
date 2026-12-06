import { NextResponse } from "next/server";
import { backend } from "@/lib/store-backend";
import { products as preparedProducts } from "@/data/products";
import type { Product } from "@/types/product";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ProductRow = {
  payload: Product;
};

function visibleProducts(products: Product[]): Product[] {
  return products.filter(product => product.availability !== "out-of-stock");
}

export async function GET() {
  // Preview must use the branch's prepared catalogue so stale shared
  // database rows cannot hide newly added or updated plans. Production
  // continues to use the database as its source of truth.
  if (process.env.VERCEL_ENV === "preview") {
    const products = visibleProducts(preparedProducts);
    return NextResponse.json(
      {
        products,
        count: products.length,
        source: "prepared-preview",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const response = await backend(
      "/rest/v1/store_products?select=payload&order=created_at.desc",
      { method: "GET" },
    );

    if (!response.ok) {
      console.error(
        "Public product fetch failed:",
        response.status,
        await response.text(),
      );
      return NextResponse.json(
        { error: "Products are temporarily unavailable." },
        {
          status: 503,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    const rows: ProductRow[] = await response.json();

    if (!Array.isArray(rows)) {
      throw new Error("Unexpected product response");
    }

    const databaseProducts = rows
      .map((row) => row.payload)
      .filter(
        (product): product is Product =>
          product !== null &&
          typeof product === "object" &&
          typeof product.slug === "string" &&
          typeof product.name === "string" &&
          Array.isArray(product.plans),
      );

    // The database remains the production source of truth. Unavailable
    // products stay in the database/admin panel but are hidden publicly.
    const products = visibleProducts(
      databaseProducts.length > 0 ? databaseProducts : preparedProducts,
    );

    return NextResponse.json(
      {
        products,
        count: products.length,
        source: databaseProducts.length > 0 ? "database" : "prepared-preview",
      },
      {
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (error) {
    console.error("SastaStore products API error:", error);
    return NextResponse.json(
      { error: "Unable to load products. Please try again." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}

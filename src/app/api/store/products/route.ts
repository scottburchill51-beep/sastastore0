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

function preparedCatalogueResponse(reason: string) {
  const products = visibleProducts(preparedProducts);
  console.error("Serving prepared product catalogue fallback:", reason);
  return NextResponse.json(
    {
      products,
      count: products.length,
      source: "prepared-fallback",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET() {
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
      const details = await response.text();
      return preparedCatalogueResponse(
        `Supabase returned HTTP ${response.status}: ${details.slice(0, 500)}`,
      );
    }

    const rows: ProductRow[] = await response.json();

    if (!Array.isArray(rows)) {
      return preparedCatalogueResponse("Supabase returned an unexpected response shape");
    }

    const databaseProducts = rows
      .map((row) => row?.payload)
      .filter(
        (product): product is Product =>
          product !== null &&
          typeof product === "object" &&
          typeof product.slug === "string" &&
          typeof product.name === "string" &&
          Array.isArray(product.plans),
      );

    const products = visibleProducts(
      databaseProducts.length > 0 ? databaseProducts : preparedProducts,
    );

    return NextResponse.json(
      {
        products,
        count: products.length,
        source: databaseProducts.length > 0 ? "database" : "prepared-fallback",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown product API error";
    return preparedCatalogueResponse(message);
  }
}

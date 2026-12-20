
import Link from "next/link";
import { redirect } from "next/navigation";

import { Container } from "@/components/ui/Container";
import { backend, getSession } from "@/lib/store-backend";

import CheckoutForm from "./CheckoutForm";
import { products as preparedProducts } from "@/data/products";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Secure Checkout | SastaStore",
  description:
    "Complete your SastaStore digital product order and submit payment details for verification.",
  robots: {
    index: false,
    follow: false,
  },
};

type Props = {
  searchParams: Promise<{
    product?: string;
    plan?: string;
  }>;
};

type ProductData = {
  name?: string;
  availability?: string;
  plans?: Array<{
    id?: string | number;
    name?: string;
    price?: string | number;
    available?: boolean;
  }>;
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 2,
  }).format(amount);
}

function Unavailable({
  message,
}: {
  message: string;
}) {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-gradient-to-br from-[#EFF8FF] via-white to-[#ECFDF5] px-4 py-16 text-slate-900">
      <div className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-xl shadow-emerald-100/40 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-3xl font-extrabold text-amber-600">
          !
        </div>

        <h1 className="mt-6 text-2xl font-extrabold sm:text-3xl">
          Checkout Unavailable
        </h1>

        <p className="mt-4 text-sm leading-8 text-slate-600">
          {message}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Browse Products
          </Link>

          <Link
            href="/contact"
            className="rounded-xl border border-emerald-200 bg-white px-6 py-3 text-sm font-bold text-blue-700 transition hover:bg-emerald-50"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </main>
  );
}

export default async function CheckoutPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const slug = params.product || "";
  const planId = params.plan || "";

  if (!slug && !planId) {
    redirect("/cart");
  }

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !planId ||
    planId.length > 100
  ) {
    return (
      <Unavailable message="Please select a valid product and subscription plan before proceeding to checkout." />
    );
  }

  const { user, token } = await getSession();

  if (!user || !token) {
    const destination =
      `/checkout?product=${encodeURIComponent(slug)}` +
      `&plan=${encodeURIComponent(planId)}`;

    redirect(
      `/login?next=${encodeURIComponent(destination)}`,
    );
  }

  let product: ProductData | undefined;

  if (process.env.VERCEL_ENV === "preview") {
    product = preparedProducts.find((item) => item.slug === slug);
  } else {
    try {
      const query = new URLSearchParams({ slug: "eq." + slug, select: "payload", limit: "1" });
      const response = await backend("/rest/v1/store_products?" + query.toString(), {}, token);
      if (!response.ok) throw new Error("Product lookup failed");
      const rows = await response.json();
      product = Array.isArray(rows) ? rows[0]?.payload : undefined;
    } catch {
      return <Unavailable message="We could not verify this product right now. Please try again later or contact support." />;
    }
  }

  if (
    !product ||
    !Array.isArray(product.plans) ||
    product.availability === "out-of-stock"
  ) {
    return (
      <Unavailable message="This product is currently unavailable. Please explore another product or contact support." />
    );
  }

  const plan = product.plans.find(
    (item) => String(item.id) === planId,
  );

  if (!plan || plan.available === false) {
    return (
      <Unavailable message="The selected subscription plan is unavailable. Please return to the product page and choose another plan." />
    );
  }

  const amount = Number(plan.price);

  if (
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return (
      <Unavailable message="This subscription plan does not have a valid price. Please contact support before making any payment." />
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f4f7fb] py-6 text-slate-900 sm:py-10">
      <Container>
        <div className="mx-auto max-w-6xl">
          {/* Breadcrumb */}
          <nav
            aria-label="Checkout breadcrumb"
            className="mb-7 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500"
          >
            <Link
              href="/products"
              className="transition hover:text-blue-700"
            >
              Products
            </Link>

            <span>/</span>

            <Link
              href={`/products/${slug}`}
              className="transition hover:text-blue-700"
            >
              {product.name || slug}
            </Link>

            <span>/</span>

            <span className="font-bold text-emerald-800">
              Checkout
            </span>
          </nav>

          {/* Actual Working Checkout Form */}
          <section className="mt-2" aria-label="Payment details">
            <CheckoutForm
              productSlug={slug}
              productName={product.name || slug}
              planId={planId}
              planName={plan.name || planId}
              amount={amount}
              email={user.email || ""}
              previewMode={process.env.VERCEL_ENV === "preview"}
            />
          </section>

          {/* Important Notice */}
          <div className="mt-8 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900">
              Important Payment Reminder
            </h2>

            <p className="mt-3 text-sm leading-8 text-slate-700">
              Check the recipient details and
              payment amount before transferring
              funds. If a transaction has already
              been completed, do not pay again
              solely because the page failed to
              load or an upload was interrupted.
              Check My Account or contact support
              with your transaction information.
            </p>

            <div className="mt-4 flex flex-wrap gap-4">
              <Link
                href="/account"
                className="text-sm font-extrabold text-blue-700 underline underline-offset-4"
              >
                My Account
              </Link>

              <Link
                href="/contact"
                className="text-sm font-extrabold text-amber-900 underline underline-offset-4"
              >
                Contact Support
              </Link>
            </div>
          </div>

          {/* Policies */}
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-500">
            <Link
              href="/terms"
              className="hover:text-emerald-700"
            >
              Terms & Conditions
            </Link>

            <Link
              href="/privacy"
              className="hover:text-emerald-700"
            >
              Privacy Policy
            </Link>

            <Link
              href="/refund-policy"
              className="hover:text-emerald-700"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}

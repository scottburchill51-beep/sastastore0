import { redirect } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { getSession } from "@/lib/store-backend";
import CartClient from "./CartClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shopping Basket | SastaStore", robots: { index: false, follow: false } };

export default async function CartPage() {
  const { user } = await getSession();
  if (!user) redirect("/login?next=%2Fcart");
  return <main className="min-h-screen bg-[#f6f8f6] py-12 text-slate-900">
    <Container>
      <p className="text-xs font-black uppercase tracking-widest text-blue-700">Christmas Sale</p>
      <h1 className="mt-3 text-3xl font-black sm:text-4xl">Your Shopping Basket</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">Add several digital products, apply SASTASALE if your subtotal reaches Rs.3,000, and complete one checkout with one tracking ID.</p>
      <CartClient email={user.email || ""} />
    </Container>
  </main>;
}

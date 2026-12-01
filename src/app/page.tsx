import Link from "next/link";
import { ArrowRight, BadgeCheck, BookOpen, CheckCircle2, ChevronRight, Headphones, MessageCircle, Send, ShieldCheck, Sparkles, Zap } from "lucide-react";

import { BrandLogoMarquee } from "@/components/product/BrandLogoMarquee";
import { ProductLogo } from "@/components/product/ProductLogo";
import { FloatingToolsHero } from "@/components/product/FloatingToolsHero";
import { SmartProductSearch } from "@/components/product/SmartProductSearch";
import { ProductCatalog } from "@/components/product/ProductCatalog";
import { Container } from "@/components/ui/Container";
import { products } from "@/data/products";
import { createWhatsAppUrl } from "@/lib/whatsapp";

export const metadata = {
  title: "AI Tools & Digital Subscriptions in Pakistan | SastaStore",
  description:
    "Explore AI tools, design software, productivity apps and digital subscriptions in Pakistan. Compare available plans and contact SastaStore for order support.",
  alternates: {
    canonical: "/",
  },
};

const featuredProducts = products.filter((product) => product.featured || product.popular).slice(0, 6);
const floatingProducts = products.slice(0, 10);
const spotlightProduct = featuredProducts[0];
const categories = [
  { title: "AI & Automation", subtitle: "ChatGPT, Claude, AI assistants", icon: "✦", href: "/categories?category=ai-tools", count: "AI tools" },
  { title: "Design & Video", subtitle: "Canva, CapCut, Figma and more", icon: "◈", href: "/categories?category=design-creative", count: "Creative tools" },
  { title: "Work & Productivity", subtitle: "Writing, planning and workflow", icon: "▤", href: "/categories?category=productivity-business", count: "Work tools" },
  { title: "Learning", subtitle: "Courses and skill development", icon: "⌘", href: "/courses", count: "Learning" },
];

const benefits = [
  { icon: ShieldCheck, title: "Clear plan details", text: "Check duration, features and terms before ordering." },
  { icon: MessageCircle, title: "WhatsApp ordering", text: "Talk to our team to confirm your order." },
  { icon: Headphones, title: "Customer assistance", text: "Get help choosing the right digital product." },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-PK").format(price);
}

export default function HomePage() {
  const whatsappUrl = createWhatsAppUrl("Hello SastaStore, I want help choosing a digital product.");
  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f8f6] text-[#17372e]">
      <div className="border-b border-[#dce8df] bg-[#edf6f0] text-[#17372e]">
        <Container>
          <div className="overflow-hidden py-1">
            <div className="flex w-max animate-[ticker_34s_linear_infinite] items-center whitespace-nowrap text-[10px] font-bold uppercase tracking-[.12em] sm:text-[11px]">
              <div className="flex shrink-0 items-center gap-6 pr-6">
                <span className="inline-flex items-center gap-2"><Zap className="h-3.5 w-3.5 text-[#267253]" /> Digital tools at affordable prices</span>
                <span className="text-[#267253]">✦</span>
                <span>WhatsApp order assistance</span>
                <span className="text-[#267253]">✦</span>
                <span>Explore AI, design and productivity tools</span>
                <span className="text-[#267253]">✦</span>
                <span>Digital courses and learning resources</span>
                <span className="text-[#267253]">✦</span>
              </div>
              <div aria-hidden="true" className="flex shrink-0 items-center gap-6 pr-6">
                <span>Digital tools at affordable prices</span>
                <span className="text-[#267253]">✦</span>
                <span>WhatsApp order assistance</span>
                <span className="text-[#267253]">✦</span>
                <span>Explore AI, design and productivity tools</span>
                <span className="text-[#267253]">✦</span>
                <span>Digital courses and learning resources</span>
                <span className="text-[#267253]">✦</span>
              </div>
            </div>
          </div>
        </Container>
      </div>

      <section className="relative overflow-hidden bg-[#edf6f0] text-[#17372e]">
        <Container>
          <div className="relative grid min-h-[530px] items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:py-24">
            <div className="animate-fade-up max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#267253]/40 bg-[#267253]/10 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-[#17372e]">
                <span className="status-dot h-2 w-2 rounded-full bg-[#267253]" />
                SastaStore digital marketplace
              </div>
              <h1 className="mt-6 text-[2.65rem] font-black leading-[1.05] tracking-[-.045em] sm:text-6xl lg:text-[4.35rem]">
                Premium tools.
                <span className="mt-1 block text-[#267253]">Smarter prices.</span>
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-[#64748b] sm:text-base sm:leading-8">
                Find the digital tools you need for creating, working and growing. Explore available plans, compare options and order with help from our team.
              </p>
              <div className="mt-7 max-w-xl rounded-2xl bg-white p-2 shadow-[0_12px_32px_rgba(18,59,50,.08)]">
                <SmartProductSearch />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#popular-products" className="button-shine inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#267253] px-6 py-3 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#267253]">
                  Browse Products <ArrowRight className="h-4 w-4" />
                </a>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#dce8df] bg-white px-6 py-3 text-sm font-bold text-[#17372e] transition hover:border-[#267253] hover:bg-[#f6f8f6]">
                  <MessageCircle className="h-4 w-4" /> Chat with us
                </a>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold text-[#64748b]">
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#267253]" /> Product details before ordering</span>
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#267253]" /> Local PKR prices</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[510px] animate-fade-up [animation-delay:160ms]">
              <FloatingToolsHero products={floatingProducts} />
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#102f28] py-10 text-white sm:py-14">
        <Container>
          <div className="grid gap-6 rounded-3xl border border-white/15 bg-gradient-to-r from-[#17483a] via-[#123b32] to-[#173c56] p-6 shadow-xl sm:p-10 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
            <div>
              <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.2em] text-white">🎄 Christmas Sale Live</span>
              <h2 className="mt-4 text-3xl font-black sm:text-4xl">Heavy discounts &amp; festive giveaways</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/80">Build your basket with your favourite digital tools. Get 5% off when your basket reaches Rs.3,000 with coupon <strong>SASTASALE</strong>.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/products" className="rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#123b32] hover:bg-slate-100">Shop Christmas Sale</Link>
                <a href="https://t.me/Techboyy0" target="_blank" rel="noreferrer" className="rounded-xl border border-white/40 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">Join channel for updates</a>
              </div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
              <p className="text-xs font-black uppercase tracking-widest text-white/70">Christmas coupon</p>
              <p className="mt-2 text-3xl font-black tracking-wider">SASTASALE</p>
              <p className="mt-2 text-sm text-white/80">5% OFF · Minimum basket Rs.3,000</p>
              <p className="mt-4 text-xs text-white/60">Discount is checked and calculated by the store server at checkout.</p>
            </div>
          </div>
          <div className="mt-8 rounded-2xl border border-white/10 bg-white p-5 text-[#17372e] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><h3 className="text-lg font-black">Recent Shopping Activity</h3><p className="mt-1 text-xs text-slate-500">Illustrative sample activity — not verified customer orders.</p></div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-600">DEMO PREVIEW</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                ["CapCut Pro","Recently added"],
                ["Canva Pro","Sample activity"],
                ["ChatGPT Plus","Sample activity"],
                ["Gemini Pro","Sample activity"],
                ["Notion Plus","Sample activity"],
                ["ElevenLabs","Sample activity"],
              ].map(([product, label]) => <div key={product} className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="text-sm font-extrabold">{product}</p><p className="mt-1 text-[10px] text-slate-500">{label}</p></div>)}
            </div>
          </div>
        </Container>
      </section>

      <section className="relative z-10 -mt-1 border-b border-[#dce8df] bg-white py-5 shadow-[0_8px_24px_rgba(18,59,50,.05)]">
        <Container>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 sm:gap-7">
            <div className="flex items-start gap-3 border-r border-[#dce8df] pr-3 sm:pl-2">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ec] text-[#267253] sm:flex"><BadgeCheck className="h-5 w-5" /></span>
              <div><p className="text-xl font-black text-[#17372e] sm:text-2xl">48 Products</p><p className="mt-1 text-xs text-[#64748b]">36 currently in stock</p></div>
            </div>
            <div className="flex items-start gap-3 border-r border-[#dce8df] pr-3 sm:pl-2">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ec] text-[#267253] sm:flex"><Zap className="h-5 w-5" /></span>
              <div><p className="text-xl font-black text-[#17372e] sm:text-2xl">500+</p><p className="mt-1 text-xs text-[#64748b]">Customers</p></div>
            </div>
            <div className="flex items-start gap-3 border-r border-[#dce8df] pr-3 sm:pl-2">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ec] text-[#267253] sm:flex"><CheckCircle2 className="h-5 w-5" /></span>
              <div><p className="text-xl font-black text-[#17372e] sm:text-2xl">Instant</p><p className="mt-1 text-xs text-[#64748b]">Delivered the moment you pay</p></div>
            </div>
            <div className="flex items-start gap-3 sm:pl-2">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ec] text-[#267253] sm:flex"><Headphones className="h-5 w-5" /></span>
              <div>
                <p className="text-xl font-black text-[#17372e] sm:text-2xl">Live support</p>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
                  <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#267253] hover:underline"><MessageCircle className="h-3.5 w-3.5" /> Chat</a>
                  <a href="https://t.me/Techboyy0" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#267253] hover:underline"><Send className="h-3.5 w-3.5" /> Telegram</a>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <BrandLogoMarquee />

      {spotlightProduct && (
        <section className="bg-white py-12 sm:py-16">
          <Container>
            <div className="overflow-hidden rounded-[1.5rem] border border-[#dfe7dc] bg-[#f6f8f6] shadow-sm">
              <div className="grid items-center gap-7 p-6 sm:p-9 lg:grid-cols-[.85fr_1.15fr] lg:p-11">
                <div className="flex min-h-[230px] items-center justify-center rounded-2xl bg-[#edf6f0] p-8">
                  <div className="rounded-2xl bg-white p-6 shadow-[0_12px_35px_rgba(22,54,34,.09)] transition duration-500 hover:scale-105">
                    <ProductLogo name={spotlightProduct.name} logo={spotlightProduct.logo} size="large" priority />
                  </div>
                </div>
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full bg-[#267253]/25 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.16em] text-[#123b32]"><Sparkles className="h-3.5 w-3.5" /> Featured pick</p>
                  <h2 className="mt-4 text-2xl font-black tracking-tight text-[#17372e] sm:text-3xl">{spotlightProduct.name}</h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-[#64748b]">{spotlightProduct.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {spotlightProduct.features.slice(0, 3).map((feature) => <span key={feature} className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce8df] bg-white px-3 py-2 text-[11px] font-semibold text-[#267253]"><CheckCircle2 className="h-3.5 w-3.5 text-[#267253]" />{feature}</span>)}
                  </div>
                  <div className="mt-6 flex flex-col gap-4 border-t border-[#dfe7dc] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div><p className="text-[10px] font-bold uppercase tracking-wider text-[#8a968b]">Starting from</p><p className="mt-1 text-2xl font-black text-[#267253]">Rs. {formatPrice(Math.min(...spotlightProduct.plans.map((plan) => plan.price)))}</p></div>
                    <Link href={`/products/${encodeURIComponent(spotlightProduct.slug)}`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#edf6f0] px-6 py-3.5 text-sm font-extrabold text-[#17372e] transition hover:-translate-y-0.5 hover:bg-[#267253]">View product details <ArrowRight className="h-4 w-4 text-[#267253]" /></Link>
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      <section className="bg-[#f6f8f6] py-14 sm:py-16">
        <Container>
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#267253]">Find what you need</p><h2 className="mt-2 text-2xl font-black tracking-tight text-[#17372e] sm:text-3xl">Shop by category</h2><p className="mt-2 text-sm text-[#64748b]">Browse tools by the way you work.</p></div>
            <Link href="/categories" className="hidden items-center gap-2 text-sm font-extrabold text-[#267253] transition hover:gap-3 sm:inline-flex">All categories <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {categories.map((category, index) => (
              <Link key={category.title} href={category.href} className={`category-tile group relative overflow-hidden rounded-2xl border border-[#dfe7dc] bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-[#267253] hover:shadow-[0_16px_35px_rgba(33,68,43,.09)] ${index === 0 ? "animate-fade-up" : ""}`}>
                <div className="flex items-center justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf4ec] text-2xl font-black text-[#267253] transition group-hover:rotate-[-5deg] group-hover:bg-[#e4eee7]">{category.icon}</span><span className="text-[9px] font-bold uppercase tracking-wider text-[#64748b]">{category.count}</span></div>
                <h3 className="mt-5 text-sm font-extrabold text-[#17372e]">{category.title}</h3>
                <p className="mt-1 text-xs leading-5 text-[#7b877d]">{category.subtitle}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#267253]">Explore <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section id="popular-products" className="scroll-mt-24 border-y border-[#dce8df] bg-[#edf6f0] py-14 text-[#17372e] sm:py-16">
        <Container>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#267253]">Live store catalogue</p><h2 className="mt-2 text-2xl font-black tracking-tight text-[#17372e] sm:text-3xl">Explore digital products</h2><p className="mt-2 text-sm text-[#64748b]">Browse the latest products, compare plans and filter by category or price.</p></div>
            <Link href="/products" className="inline-flex items-center gap-2 rounded-xl border border-[#267253]/50 bg-[#267253] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#267253]">View all products <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <ProductCatalog />
        </Container>
      </section>

      <section className="bg-[#f6f8f6] py-14 sm:py-16">
        <Container>
          <div className="relative overflow-hidden rounded-[1.5rem] bg-[#edf6f0] px-6 py-9 text-[#17372e] sm:px-10 sm:py-12">
            <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-[#dce8df]" />
            <div className="absolute -right-1 -top-11 h-44 w-44 rounded-full border border-[#267253]/20" />
            <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
              <div className="max-w-2xl"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#267253]">SastaStore learning</p><h2 className="mt-3 text-2xl font-black sm:text-3xl">Your next skill starts here.</h2><p className="mt-3 text-sm leading-7 text-[#64748b]">Explore course listings in AI, design, marketing, freelancing and more. Review the details and ask our team about access.</p></div>
              <Link href="/courses" className="button-shine inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#267253] px-6 py-3.5 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#267253]">Explore Courses <BookOpen className="h-4 w-4" /></Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-y border-[#dce8df] bg-white py-14 sm:py-16">
        <Container>
          <div className="mx-auto max-w-2xl text-center"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#267253]">Why SastaStore</p><h2 className="mt-2 text-2xl font-black text-[#17372e] sm:text-3xl">A simple way to shop digital</h2><p className="mt-3 text-sm leading-7 text-[#64748b]">Know what you are selecting, confirm the details and get help when you need it.</p></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }) => <div key={title} className="rounded-2xl border border-[#dce8df] bg-[#ffffff] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#267253] hover:shadow-lg"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf6f0] text-[#267253]"><Icon className="h-5 w-5" /></span><h3 className="mt-4 text-sm font-extrabold text-[#17372e]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#64748b]">{text}</p></div>)}
          </div>
        </Container>
      </section>

      <section className="border-y border-[#dce8df] bg-white py-14 sm:py-16">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#267253]">Quick answers</p>
            <h2 className="mt-2 text-2xl font-black text-[#17372e] sm:text-3xl">Frequently asked questions</h2>
            <p className="mt-3 text-sm leading-7 text-[#64748b]">A few helpful details before you place an order.</p>
          </div>
          <div className="mx-auto mt-8 max-w-3xl divide-y divide-[#e5ebe3] rounded-2xl border border-[#dfe7dc] bg-[#ffffff] px-5 sm:px-7">
            {[
              ["How do I place an order?", "Open the product page, review the available plans and use the WhatsApp order option to confirm your selection with our team."],
              ["Are all product plans always available?", "Availability can change. Please contact our team to confirm the current plan, price and terms before making payment."],
              ["How will I receive my product?", "Delivery or activation instructions depend on the product. Our team will explain the process when confirming your order."],
              ["Can I ask for help before ordering?", "Yes. Contact SastaStore on WhatsApp with the tool name and what you need help with."],
            ].map(([question, answer]) => (
              <details key={question} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-extrabold text-[#263d2d] marker:hidden">
                  {question}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#edf6f0] text-[#267253] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl pr-8 text-sm leading-7 text-[#64748b]">{answer}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-[#f6f8f6] py-12 sm:py-14">
        <Container>
          <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-[#dfe7dc] bg-white p-6 text-center shadow-sm sm:flex-row sm:text-left sm:p-8">
            <div><h2 className="text-xl font-black text-[#17372e]">Need help finding the right tool?</h2><p className="mt-2 text-sm text-[#64748b]">Tell us what you need and our team can help you compare available options.</p></div>
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#edf6f0] px-6 py-3.5 text-sm font-extrabold text-[#17372e] transition hover:bg-[#267253]"><MessageCircle className="h-4 w-4" /> Ask on WhatsApp</a>
          </div>
        </Container>
      </section>
    </main>
  );
}

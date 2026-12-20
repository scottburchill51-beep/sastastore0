"use client";

import { useState } from "react";

const reviews = [
  ["Ahmad", "I purchased CapCut Pro for editing. Overall review is good—very smooth editing with all templates and effects unlocked. Worth the price!"],
  ["John", "I purchased ChatGPT Plus for research and daily work. Fast responses and everything works smoothly without any issues. Highly recommended."],
  ["Zainab", "Bought Canva Pro from here and received my access within minutes. All premium elements and brand kits are unlocked. Great service!"],
  ["Usman", "I got Google Gemini Pro for my coding and study tasks. Amazing value for money and customer support is very quick to respond."],
  ["Sarah", "Super reliable store for digital tools! I bought ChatGPT Plus and the activation process was completely hassle-free. Will definitely buy again."],
  ["Bilal", "Purchased CapCut Pro for my YouTube Shorts and Reels. Zero lag, no watermarks, and instant delivery. Best seller in town."],
  ["Ayesha", "I ordered Canva Pro and Gemini Pro together. Both are working perfectly for over a month now. Trusted platform for affordable subscriptions."],
  ["Hamza", "Got ChatGPT Plus for content writing and freelancing. It saved me a lot of time and the price is much better than buying directly."],
  ["David", "Smooth transaction and instant support on WhatsApp. I bought CapCut Pro for client video projects and everything works just as promised."],
  ["Hina", "Best place to get genuine digital tools at cheap rates. Very satisfied with my Gemini Pro subscription—no login errors or downtime."]
] as const;

const countries = [{ code: "+92", name: "Pakistan" }, { code: "+1", name: "United States / Canada" }, { code: "+44", name: "United Kingdom" }, { code: "+971", name: "UAE" }, { code: "+61", name: "Australia" }, { code: "+91", name: "India" }, { code: "+966", name: "Saudi Arabia" }];

export default function PreviewUpdatesPage() {
  const [rating, setRating] = useState(5);
  const [country, setCountry] = useState("+92");
  const [name, setName] = useState("");
  const [review, setReview] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <main className="min-h-screen bg-[#f6f8f6] text-[#17372e]">
      <header className="border-b border-[#dce8df] bg-white px-5 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div><p className="text-xl font-black">SastaStore</p><p className="text-xs text-slate-500">Website updates — preview only</p></div>
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">Preview / Not Live</span>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-14 px-5 py-10">
        <section className="rounded-3xl border border-[#dce8df] bg-white p-7 sm:p-10">
          <p className="text-xs font-black uppercase tracking-[.2em] text-[#267253]">Homepage placement</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Custom Request section</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">This section is shown immediately before the Frequently Asked Questions section on the homepage.</p>
          <div className="mt-7 grid gap-6 rounded-2xl border border-[#dce8df] bg-[#edf6f0] p-6 sm:grid-cols-[1.1fr_.9fr] sm:p-8">
            <div><p className="text-xs font-extrabold uppercase tracking-widest text-[#267253]">Custom activation service</p><h2 className="mt-3 text-3xl font-black">Looking for a premium plan?</h2><p className="mt-3 text-sm leading-7 text-slate-600">Tell us which AI tool, app or subscription you need. Our team will review your request, confirm availability and send you a final quote before payment.</p><button className="mt-6 rounded-xl bg-[#267253] px-5 py-3 text-sm font-bold text-white">Request a plan →</button></div>
            <div className="rounded-2xl border border-[#dce8df] bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">How it works</p>{["Choose your tool or service","Tell us the plan you need","Receive your confirmed quote","Pay and track activation"].map((s,i)=><div key={s} className="mt-4 flex items-center gap-3 text-sm font-semibold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf6f0] text-[#267253]">{i+1}</span>{s}</div>)}</div>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">Frequently asked questions section follows here</div>
        </section>

        <section>
          <div className="mb-6"><p className="text-xs font-black uppercase tracking-[.2em] text-[#267253]">Customer feedback</p><h2 className="mt-2 text-3xl font-black">What customers say</h2><p className="mt-2 text-sm text-slate-600">Initial customer feedback supplied and confirmed by the store owner.</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map(([customer, body]) => <article key={customer} className="rounded-2xl border border-[#dce8df] bg-white p-5"><div className="flex items-center justify-between"><span className="font-extrabold">{customer}</span><span className="text-amber-500">★★★★★</span></div><p className="mt-3 text-sm leading-6 text-slate-600">“{body}”</p><p className="mt-4 text-xs font-bold text-[#267253]">Customer review</p></article>)}
          </div>
          <div className="mt-8 grid gap-6 rounded-3xl border border-[#dce8df] bg-white p-6 sm:grid-cols-[1fr_1.2fr] sm:p-8">
            <div><p className="text-xs font-black uppercase tracking-widest text-[#267253]">Share your experience</p><h3 className="mt-2 text-2xl font-black">Write a review</h3><p className="mt-2 text-sm leading-6 text-slate-600">Customer submissions will remain pending until an admin reviews and approves them.</p></div>
            {sent ? <div className="rounded-xl bg-[#edf6f0] p-5 text-sm font-bold text-[#267253]">Preview submitted — in the final site, this review will go to the admin approval queue.</div> : <form className="space-y-3" onSubmit={e=>{e.preventDefault();setSent(true);}}><label className="block text-sm font-bold">Your name<input required value={name} onChange={e=>setName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal" placeholder="Enter your name"/></label><label className="block text-sm font-bold">Your review<textarea required minLength={10} value={review} onChange={e=>setReview(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 p-3 font-normal" rows={3} placeholder="Share your experience..."/></label><div><p className="text-sm font-bold">Your rating</p><div className="mt-1 flex gap-1">{[1,2,3,4,5].map(n=><button type="button" key={n} onClick={()=>setRating(n)} className={n<=rating?"text-2xl text-amber-500":"text-2xl text-slate-300"} aria-label={n+" stars"}>★</button>)}</div></div><button className="rounded-xl bg-[#267253] px-5 py-3 text-sm font-bold text-white">Submit review</button></form>}
          </div>
        </section>

        <section className="rounded-3xl border border-[#dce8df] bg-white p-6 sm:p-8">
          <p className="text-xs font-black uppercase tracking-widest text-[#267253]">Custom request form</p><h2 className="mt-2 text-3xl font-black">Required WhatsApp contact</h2><p className="mt-2 text-sm text-slate-600">The final form will require a WhatsApp number and include an international country-code selector, defaulting to Pakistan (+92).</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">Country code<select value={country} onChange={e=>setCountry(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3">{countries.map(c=><option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</select></label><label className="text-sm font-bold">WhatsApp number <input required type="tel" className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" placeholder="3XX XXXXXXX"/></label></div>
          <p className="mt-3 text-xs text-slate-500">Selected dial code: {country}</p>
        </section>

        <section>
          <p className="text-xs font-black uppercase tracking-widest text-[#267253]">Admin dashboard</p><h2 className="mt-2 text-3xl font-black">One clear management area</h2><div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[["Manage Orders","Review payment proofs and manage customer orders."],["Manage Products","Add products, edit listings and manage prices."],["Custom Requests","Review requests, quotes and activation status."],["Manage Reviews","Approve or reject customer reviews before publication."]].map(([title,desc])=><article key={title} className="rounded-2xl border border-[#dce8df] bg-white p-5"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf6f0] text-lg text-[#267253]">✓</div><h3 className="mt-4 font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p></article>)}
          </div>
          <p className="mt-4 text-xs text-slate-500">Review moderation: Pending → Approve / Reject → Approved reviews appear on the public website.</p>
        </section>
        <footer className="border-t border-[#dce8df] pt-6 text-center text-xs text-slate-500">SastaStore preview concept · This page does not submit real requests or save reviews.</footer>
      </div>
    </main>
  );
}

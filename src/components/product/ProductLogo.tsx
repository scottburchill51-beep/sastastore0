"use client";

import { useEffect, useMemo, useState } from "react";

type ProductLogoProps = {
  name: string;
  slug?: string;
  logo: string;
  size?: "small" | "large";
  priority?: boolean;
};

// Legacy product folders whose actual filenames or folder names differ.
const exactLogoPaths: Record<string, string> = {
  "/products/muse-ai/logo.webp": "/products/muse-ai/Logo.png",
  "/products/outlook-hotmail-pva/logo.webp": "/products/outlook-hotmail-pva/Logo.png",
  "/products/telegram-pva/logo.webp": "/products/telegram-pva/Logo.png",
};

const slugLogoPaths: Record<string, string> = {
  "muse-ai": "/products/muse-ai/Logo.png",
  "outlook-hotmail-pva": "/products/outlook-hotmail-pva/Logo.png",
  "telegram-account-pva": "/products/telegram-pva/Logo.png",
  "tiktok-uk-usa-account": "/products/tiktok-account/logo.png",
  envato: "/products/envato-core/logo.png",
};

const brandFaviconDomains: Array<{ match: RegExp; domain: string }> = [
  { match: /cam\s*scanner|camscanner/i, domain: "camscanner.com" },
  { match: /miro/i, domain: "miro.com" },
  { match: /linkedin|sales.navigator/i, domain: "linkedin.com" },
  { match: /hostinger/i, domain: "hostinger.com" },
];

function brandFallback(name: string, slug = "") {
  const identity = `${name} ${slug}`;
  const match = brandFaviconDomains.find((entry) => entry.match.test(identity));
  return match
    ? `https://www.google.com/s2/favicons?domain=${match.domain}&sz=128`
    : "";
}

function resolveLogoPath(path: string) {
  const value = (path || "").trim();
  if (exactLogoPaths[value]) return exactLogoPaths[value];
  if (value.startsWith("/") && /\.webp(?=$|[?#])/i.test(value)) {
    return value.replace(/\.webp(?=$|[?#])/i, ".png");
  }
  return value;
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words.length > 1
    ? words.slice(0, 2).map((word) => word[0]).join("")
    : (words[0] || "S").slice(0, 2)).toUpperCase();
}

export function ProductLogo({
  name,
  slug,
  logo,
  size = "small",
  priority = false,
}: ProductLogoProps) {
  const dimensions = size === "large" ? 64 : 48;
  const candidates = useMemo(() => {
    const localLogos = slug
      ? [
          slugLogoPaths[slug],
          `/products/${slug}/logo.png`,
          `/products/${slug}/Logo.png`,
          `/products/${slug}/logo.webp`,
          `/products/${slug}/Logo.webp`,
          `/products/${slug}/logo.jpg`,
          `/products/${slug}/logo.jpeg`,
        ]
      : [];
    return [...new Set([
      ...localLogos,
      resolveLogoPath(logo),
      logo,
      brandFallback(name, slug),
    ].filter(Boolean))];
  }, [name, slug, logo]);

  const [sourceIndex, setSourceIndex] = useState(0);
  const [failed, setFailed] = useState(candidates.length === 0);

  useEffect(() => {
    setSourceIndex(0);
    setFailed(candidates.length === 0);
  }, [candidates]);

  const imageSrc = candidates[sourceIndex];

  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#dce8df] bg-white ${size === "large" ? "h-16 w-16" : "h-12 w-12"}`}>
      {!failed && imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={imageSrc}
          src={imageSrc}
          alt={`${name} logo`}
          width={dimensions}
          height={dimensions}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={`h-full w-full object-contain ${size === "large" ? "p-2" : "p-1.5"}`}
          onError={() => {
            if (sourceIndex + 1 < candidates.length) {
              setSourceIndex((current) => current + 1);
            } else {
              setFailed(true);
            }
          }}
        />
      ) : (
        <span
          aria-label={`${name} logo`}
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#e8f5ed] to-[#c8ead5] font-extrabold text-[#176344]"
        >
          {initials(name)}
        </span>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

type ProductLogoProps = {
  name: string;
  logo: string;
  size?: "small" | "large";
  priority?: boolean;
};

// A few legacy product records use a capitalized asset filename.
const exactLogoPaths: Record<string, string> = {
  "/products/muse-ai/logo.webp": "/products/muse-ai/Logo.png",
  "/products/outlook-hotmail-pva/logo.webp": "/products/outlook-hotmail-pva/Logo.png",
  "/products/telegram-pva/logo.webp": "/products/telegram-pva/Logo.png",
};

const supabaseStorageBase = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\\/+$/, "")}/storage/v1/object/public/product-images/`
  : "";

function resolveLogoPath(path: string) {
  const value = (path || "").trim();
  if (!value) return "";
  if (/^https?:\\/\\//i.test(value)) return value;
  if (exactLogoPaths[value]) return exactLogoPaths[value];
  if (value.startsWith("/") && /\\.webp(?=$|[?#])/i.test(value)) {
    return value.replace(/\\.webp(?=$|[?#])/i, ".png");
  }

  // Some older product payloads store only the UUID filename even though
  // the image itself lives in Supabase Storage's public product-images bucket.
  if (
    supabaseStorageBase &&
    !value.startsWith("/") &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.png$/i.test(value)
  ) {
    return `${supabaseStorageBase}${encodeURIComponent(value)}`;
  }

  return value;
}

function initials(name: string) {
  const words = name.trim().split(/\\s+/).filter(Boolean);
  return (words.length > 1
    ? words.slice(0, 2).map((word) => word[0]).join("")
    : (words[0] || "S").slice(0, 2)).toUpperCase();
}

export function ProductLogo({ name, logo, size = "small", priority = false }: ProductLogoProps) {
  const dimensions = size === "large" ? 64 : 48;
  const src = resolveLogoPath(logo);
  const [tryOriginal, setTryOriginal] = useState(false);
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    setTryOriginal(false);
    setFailed(!src);
  }, [src]);

  const imageSrc = tryOriginal ? logo : src;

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
            // Retry the original only for normalized local asset paths.
            // A failed Supabase URL should fall through instead of requesting
            // the same UUID filename as a broken relative URL.
            if (!tryOriginal && logo && logo !== src && logo.startsWith("/")) {
              setTryOriginal(true);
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


"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Header } from "@/components/layout/Header";
import { BasketProvider } from "@/components/cart/BasketProvider";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { Preloader } from "@/components/layout/Preloader";

export function SiteChrome({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const authPages = [
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ];

  const isAuthPage = authPages.some(
    (path) =>
      pathname === path ||
      pathname.startsWith(`${path}/`)
  );

  if (isAuthPage) {
    return (
      <>
        <Preloader />
        {children}
      </>
    );
  }

  return (
    <>
      <BasketProvider>
        <Preloader />
        <Header />
        {children}
        <Footer />
        <FloatingWhatsApp />
      </BasketProvider>
    </>
  );
}

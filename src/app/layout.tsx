import { Suspense } from "react";
import type { ReactNode } from "react";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ChatbotWidget } from "@/components/chatbot-widget";

export const metadata = {
  title: "Lifeline | Blood donation, made human",
  description:
    "Connect with your community and make blood donation easier, one act of care at a time.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <AppProviders>
          <a
            href="#main-content"
            className="sr-only z-50 rounded-md bg-background px-4 py-2 text-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          <Suspense fallback={<div className="h-[4.5rem] border-b border-border" />}>
            <SiteHeader />
          </Suspense>
          {children}
          <ChatbotWidget />
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}

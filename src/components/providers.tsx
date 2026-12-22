"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { ToastContainer } from "react-toastify";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <ToastContainer position="bottom-right" theme="auto" />
    </ThemeProvider>
  );
}

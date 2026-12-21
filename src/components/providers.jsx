"use client";

import { ThemeProvider } from "next-themes";
import { ToastContainer } from "react-toastify";

export function AppProviders({ children }) {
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

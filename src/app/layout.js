import "./globals.css";
import { AppProviders } from "@/components/providers";

export const metadata = {
  title: "Lifeline | Blood donation, made human",
  description:
    "Connect with your community and make blood donation easier, one act of care at a time.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

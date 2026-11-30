import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";
import { ToastProvider } from "@/components/shared/ToastProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Clintra | Care. Connect. Clintra.",
    template: "%s | Clintra",
  },
  description:
    "Nigerian-first clinic and doctor management SaaS for appointments, patients, staff, subscriptions, and public booking pages.",
  metadataBase: new URL(BRAND.appUrl),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="flex min-h-full flex-col">
        <TooltipProvider delay={200}>
          <ToastProvider>{children}</ToastProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}

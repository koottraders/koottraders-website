import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KOOTTRADERS — Institutional Market Research",
  description: "A provenance-first market intelligence research platform. Live market data, AI, authentication, broker connections, and execution remain disabled until real providers are configured.",
  applicationName: "KOOTTRADERS",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

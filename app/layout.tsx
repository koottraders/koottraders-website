import type { Metadata } from "next";
import "./globals.css";
import SiteShell from "../components/site-shell";

export const metadata: Metadata = {
  title: "KOOTTRADERS — Institutional Market Research",
  description: "A provenance-first market intelligence research platform. Market data, AI, authentication, broker connections, and execution remain disabled until real providers are configured.",
  applicationName: "KOOTTRADERS",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap" rel="stylesheet" /></head><body><SiteShell>{children}</SiteShell></body></html>;
}

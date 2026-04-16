import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";

import { SiteHeader } from "@/components/site-header";

import { Providers } from "./providers";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const bodyFont = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "HeritageVault",
    template: "%s | HeritageVault",
  },
  description:
    "A blockchain provenance system for minting and managing digital heritage certificates.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} h-full`}
    >
      <body className="min-h-full bg-parchment text-ink antialiased">
        <Providers>
          <div className="relative min-h-screen overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(143,103,68,0.22),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(54,84,70,0.18),_transparent_36%)]" />
            <SiteHeader />
            <main className="relative">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz", "SOFT", "WONK"],
  display: "swap"
});

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap"
});

const siteName = process.env.SITE_NAME || "Dispatch";

export const metadata: Metadata = {
  title: { default: siteName, template: `%s — ${siteName}` },
  description: "A dispatch of essays, notes, and field reports.",
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000")
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${mono.variable}`}>
      <body className="bg-ink-800 text-paper font-body antialiased selection:bg-gold selection:text-ink-900">
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SiteChrome from "@/components/SiteChrome";
import RegisterSW from "@/components/RegisterSW";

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

const siteName = process.env.SITE_NAME || "Persona";

export const metadata: Metadata = {
  title: { default: siteName, template: `%s — ${siteName}` },
  description: process.env.SITE_DESCRIPTION || "Essays, notes and other writing.",
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  applicationName: siteName,
  appleWebApp: { capable: true, title: siteName, statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png"
  }
};

export const viewport: Viewport = {
  themeColor: "#14171F",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${mono.variable}`}>
      <body className="bg-ink-800 text-paper font-body antialiased selection:bg-gold selection:text-ink-900">
        <SiteChrome>
          <Navbar />
        </SiteChrome>
        <main>{children}</main>
        <SiteChrome>
          <Footer />
        </SiteChrome>
        <RegisterSW />
      </body>
    </html>
  );
}

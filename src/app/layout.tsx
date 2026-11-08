import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://bharosacod.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "BharosaCOD — Nepal's #1 COD Pre-Deposit & RTO Shield",
    template: "%s | BharosaCOD Nepal",
  },
  description:
    "भरोसा COD: Nepal's Omnichannel COD Pre-Deposit, Landmark Sanitizer & Multi-Courier Orchestrator. Eliminate 32% RTO rates with 4-Gate verified deliveries across all 77 districts. eSewa • Khalti • Pathao • NCM.",
  keywords: [
    "BharosaCOD", "COD Nepal", "Cash on Delivery Nepal", "RTO reduction Nepal",
    "eSewa", "Khalti", "Fonepay", "Pathao", "NCM courier", "Nepal e-commerce",
    "social commerce Nepal", "Instagram selling Nepal", "TikTok shop Nepal",
  ],
  authors: [{ name: "BharosaCOD Nepal", url: BASE_URL }],
  openGraph: {
    type: "website",
    locale: "ne_NP",
    url: BASE_URL,
    siteName: "BharosaCOD Nepal",
    title: "BharosaCOD — Nepal's #1 COD Pre-Deposit & RTO Shield",
    description:
      "COD RTO ३२% → ५.८% मा घटाउनुस्। eSewa, Khalti र Fonepay मार्फत रू १०० धरौटी संकलन गर्नुस्।",
  },
  twitter: {
    card: "summary_large_image",
    title: "BharosaCOD — Nepal's #1 COD Pre-Deposit & RTO Shield",
    description: "COD RTO ३२% → ५.८% मा घटाउनुस्।",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1e40af" },
    { media: "(prefers-color-scheme: dark)", color: "#1e3a8a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ne" dir="ltr">
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased bg-slate-50`}>
        {children}
      </body>
    </html>
  );
}

import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

// ✅ Metadata for SEO, browser tabs & social previews
export const metadata: Metadata = {
  title: "SEO Audit Pro – Powered by eficiatech",
  description:
    "Run a free SEO audit and discover exactly what’s holding your site back — powered by eficiatech.",
  keywords: [
    "SEO audit",
    "website performance",
    "eficiatech",
    "SEO tool",
    "site analysis",
    "technical SEO",
  ],
  authors: [{ name: "eficiatech" }],
  openGraph: {
    title: "SEO Audit Pro – Powered by eficiatech",
    description:
      "Run a free SEO audit in seconds. Fix what matters. Rank faster.",
    url: "https://seo-audit-pro-one.vercel.app",
    siteName: "SEO Audit Pro",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "SEO Audit Pro by eficiatech",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SEO Audit Pro – Powered by eficiatech",
    description:
      "Get instant SEO insights and fix what matters. Free audit tool by eficiatech.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.ico",
  },
};

// ✅ Root layout structure
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#0ABAB5" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className={`${inter.className} bg-[#F8FAFC] text-[#0A1B2A]`}>
        {children}
      </body>
    </html>
  );
}
import type { Metadata, Viewport } from "next";
import { Zilla_Slab, Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const zillaSlab = Zilla_Slab({
  variable: "--font-slab",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0E1420",
};

const BASE_URL = "https://mohammadaosaf.com";

export const metadata: Metadata = {
  title: {
    default: "Mohammad Aosaf",
    template: "%s — Mohammad Aosaf",
  },
  description:
    "AI & Full-Stack Engineer building production agentic AI systems end to end.",
  metadataBase: new URL(BASE_URL),
  alternates: { canonical: BASE_URL },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "Mohammad Aosaf",
    title: "Mohammad Aosaf",
    description:
      "AI & Full-Stack Engineer building production agentic AI systems end to end.",
    images: [
      {
        url: `${BASE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Mohammad Aosaf — AI & Full-Stack Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Aosaf",
    description:
      "AI & Full-Stack Engineer building production agentic AI systems end to end.",
    images: [`${BASE_URL}/opengraph-image`],
    creator: "@Hertz_7",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${zillaSlab.variable} ${hankenGrotesk.variable} antialiased h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Lets CSS tell "JavaScript is running" from "it is not" before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-full bg-[var(--cl-ink)] text-[var(--cl-bone)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[var(--cl-bone)] focus:text-[var(--cl-card-ink)] focus:text-sm focus:font-semibold"
        >
          Skip to content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

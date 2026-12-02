import { Bricolage_Grotesque, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { Spotlight } from "@/components/Spotlight";

/*
 * Case-study pages keep the previous look until they are rewritten (see
 * PRODUCT.md: they still carry internal detail). Their fonts load here, not in
 * the root layout, so the home page does not download them.
 */
const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono-src",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const legacyStacks = {
  "--stack-display": 'var(--font-display), "Bricolage Grotesque", Georgia, serif',
  "--stack-body": 'var(--font-body), "IBM Plex Sans", system-ui, sans-serif',
  "--stack-mono": 'var(--font-mono-src), ui-monospace, SFMono-Regular, Menlo, monospace',
  fontFamily: "var(--stack-body)",
} as React.CSSProperties;

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${bricolage.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} min-h-screen bg-[var(--ground)] text-[var(--prose)]`}
      style={legacyStacks}
    >
      <Spotlight />
      {children}
    </div>
  );
}

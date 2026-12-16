import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cx } from "@/lib/utils";
// globals.css first: it declares the cascade-layer order the design package slots into.
import "./globals.css";
import "@reclaimprotocol/design/tokens.css";
import "@reclaimprotocol/design/css";
import "katex/dist/katex.min.css";
import { siteConfig } from "@/config/site";
import { Providers } from "@/components/providers";
import PrimarySiteNav from "@/components/common/primary-site-nav";
import PrimarySiteFooter from "@/components/common/primary-site-footer";
import { ReclaimBehaviors } from "@/components/design/reclaim-behaviors";
import { AmbientBackground } from "@/components/design/ambient-background";
import { GoogleAnalytics } from "@/components/google-analytics";

// Self-hosted (latin subset) so builds don't depend on fetching Google Fonts.
const ibmPlexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-mono-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/ibm-plex-mono-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

const ibmPlexSans = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "arial"],
});

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? siteConfig.url),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F7FB" },
    { media: "(prefers-color-scheme: dark)", color: "#040A20" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cx(ibmPlexMono.variable, ibmPlexSans.variable)}
      suppressHydrationWarning
    >
      <body>
        <Providers>
          <ReclaimBehaviors />
          <div className="rc-surface">
            <AmbientBackground />
            {/* The guilloche controller draws its rings into this layer. */}
            <div data-reclaim-guilloche aria-hidden="true" />
            <PrimarySiteNav />
            <main className="site-main">{children}</main>
            <PrimarySiteFooter />
          </div>
        </Providers>
        <GoogleAnalytics />
      </body>
    </html>
  );
}

import Script from "next/script";

// GA4 property "reclaim-blog" (separate from Builder's property).
// Client-side route changes are counted by GA4's enhanced measurement
// ("page changes based on browser history events"), and outbound clicks
// (e.g. to reticket.in) are recorded automatically.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-GL409423WK";

export function GoogleAnalytics() {
  // Only production deploys report, so previews and local builds don't skew numbers.
  if (process.env.VERCEL_ENV !== "production") return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}

import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import "./stage.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
// Site-wide promo pop-up. Currently OFF. To run a promo again, uncomment this
// import and the <TalkNightBanner /> mount below (see components/TalkNightBanner.tsx
// for the copy, link, and event date to update).
// import TalkNightBanner from "@/components/TalkNightBanner";
// Site-wide "tickets are on sale" bar. Self-gating on SIGNAL_LIVE and on
// the routes that own their own chrome, so it is inert until sales open.
import MetaPixel from "@/components/MetaPixel";
import { Analytics } from "@vercel/analytics/next";
import { getNavConfig } from "@/lib/cms-content";

// 2027 look: Archivo with its width axis. The variable keeps its old name so tokens and --font-sans follow.
const display = Archivo({
  axes: ["wdth"],
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

// Product voice (admin, email, documents, forms). Bricolage stays the public brand voice.
const ui = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TEDx talks and events in Newcastle, NSW · TEDxNewy",
  description:
    "TEDxNewy is an independently licensed TED event in Newcastle, NSW, on Awabakal and Worimi Country. Watch our talks and hear about 2027.",
  metadataBase: new URL("https://tedxnewy.com.au"),
  // NO `title`/`description` inside openGraph on purpose. A child page that
  // does not declare its own `openGraph` inherits this whole object, so
  // hardcoding a headline here silently stamped it on 20 of 23 pages: every
  // one of them shared as "TEDxNewy · Season 2026" with a blurb about the
  // 30 April salon, long after that event had been and gone. Leaving these
  // out lets Next fall back to each page's own `title` and `description`,
  // which is what every page already writes properly for SEO. Check
  // `/dev/og` after touching this: it reads the tags back off the live pages
  // and will show the regression immediately.
  openGraph: {
    type: "website",
    siteName: "TEDxNewy",
    locale: "en_AU",
    // Resolved against each page's own path, so every page gets its own og:url.
    url: "./",
  },
  twitter: { card: "summary_large_image" },
};

// Schema.org JSON-LD. Two graphs combined: Organization (brand identity,
// social profiles, founding) and WebSite (publisher reference). Helps
// Google/Bing cluster brand queries and unlocks sitelinks eligibility.
const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://tedxnewy.com.au/#organization",
      name: "TEDxNewy",
      alternateName: ["TEDx Newy", "TEDx Newcastle", "TEDxCooksHill"],
      legalName: "Newcastle Ideas Network Limited",
      url: "https://tedxnewy.com.au",
      logo: {
        "@type": "ImageObject",
        url: "https://tedxnewy.com.au/brand/tedxnewy-black.png",
      },
      email: "hello@tedxnewy.com.au",
      description:
        "TEDxNewy is an independently licensed TED event on Awabakal and Worimi Country in Newcastle, Australia. Ideas worth spreading, from the Hunter.",
      sameAs: [
        "https://instagram.com/tedxnewy",
        "https://www.linkedin.com/company/tedxnewy",
        "https://www.facebook.com/tedxnewy",
        "https://tiktok.com/@tedxnewy",
      ],
      areaServed: {
        "@type": "Place",
        name: "Newcastle, NSW, Australia",
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://tedxnewy.com.au/#website",
      name: "TEDxNewy",
      url: "https://tedxnewy.com.au",
      publisher: { "@id": "https://tedxnewy.com.au/#organization" },
      inLanguage: "en-AU",
    },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nav = await getNavConfig();
  return (
    <html
      lang="en"
      className={`${display.variable} ${ui.variable}`}
    >
      {/* flex column + flex-1 on <main> is the sticky-footer pattern: without
          it, `min-h-screen` still stretches the body to the full viewport but
          the footer sits directly under the content, so any page shorter than
          the screen shows the cream body background in the gap below it. Nav
          is `fixed`, so it stays out of this flow. */}
      <body className="voice-brand flex min-h-screen flex-col font-sans antialiased">
        <MetaPixel />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
        />
        <Nav nav={nav} />
        <main className="flex-1">{children}</main>
        <Footer />
        {/* Promo pop-up disabled. Uncomment to re-enable (see import note above). */}
        {/* <TalkNightBanner /> */}
        <Analytics />
      </body>
    </html>
  );
}

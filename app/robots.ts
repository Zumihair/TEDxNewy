import type { MetadataRoute } from "next";

/**
 * Robots policy. Everything public is crawlable, AI crawlers included; only
 * the admin, internal APIs and door sign-in are blocked. Pages that must stay
 * out of search (/thanks, /unsubscribe, /feedback, /meet, /signal/links, /dev)
 * are deliberately NOT blocked here: they carry a noindex, and a crawler has
 * to be able to fetch the page to see it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/door/"],
    },
    sitemap: "https://tedxnewy.com.au/sitemap.xml",
    host: "https://tedxnewy.com.au",
  };
}

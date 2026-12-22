import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/cms-content";
import { getVolunteerRoles } from "@/lib/volunteer-roles";
import { SITE } from "@/lib/seo";

export const revalidate = 3600;

/**
 * The site's sitemap: every indexable public page, event pages from the live
 * CMS and open volunteer roles. No redirecting or noindex URLs, and no
 * lastModified: we don't hold a real updated date for these pages, and a
 * "now" stamp teaches crawlers to ignore it.
 *
 * Speakers deliberately have no entries: a speaker is a `?speaker=<slug>` view
 * on their event page, not a page of its own.
 */
type Entry = MetadataRoute.Sitemap[number];

const STATIC_ROUTES: Array<[path: string, changeFrequency: Entry["changeFrequency"], priority: number]> = [
  // Trailing slash matches the canonical.
  ["/", "weekly", 1.0],

  ["/talks", "monthly", 0.9],
  ["/events", "weekly", 0.8],
  ["/mission", "monthly", 0.8],
  ["/signal", "monthly", 0.8],
  ["/signature", "monthly", 0.7],
  ["/salons", "monthly", 0.7],
  ["/volunteer", "monthly", 0.7],
  ["/speak", "monthly", 0.7],
  ["/partner", "monthly", 0.6],
  ["/sponsors", "monthly", 0.6],
  ["/team", "monthly", 0.6],
  ["/subscribe", "yearly", 0.6],
  ["/contact", "yearly", 0.5],
  ["/media", "monthly", 0.5],

  // 2026 recaps: finished events.
  ["/newcastle-2050-salon", "yearly", 0.5],
  ["/60-second-talk-night", "yearly", 0.5],
  ["/youth-futures-lab", "yearly", 0.5],
  ["/student-speaker-competition", "yearly", 0.4],

  // Legal.
  ["/privacy", "yearly", 0.2],
  ["/terms", "yearly", 0.2],
  ["/code-of-conduct", "yearly", 0.2],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: Entry[] = STATIC_ROUTES.map(([path, changeFrequency, priority]) => ({
    url: `${SITE}${path}`,
    changeFrequency,
    priority,
  }));

  // Both helpers fall back to static data if Supabase is unreachable, so we
  // still publish a stable sitemap.
  const [events, roles] = await Promise.all([getEvents(), getVolunteerRoles()]);

  // Events with a linkUrl redirect there, so they stay out.
  const eventRoutes: Entry[] = events
    .filter((e) => !e.linkUrl)
    .map((e) => ({ url: `${SITE}/events/${e.slug}`, changeFrequency: "yearly", priority: 0.6 }));

  // The general role has no page of its own.
  const roleRoutes: Entry[] = roles
    .filter((r) => !r.general)
    .map((r) => ({ url: `${SITE}/volunteer/roles/${r.slug}`, changeFrequency: "monthly", priority: 0.5 }));

  return [...staticRoutes, ...eventRoutes, ...roleRoutes];
}

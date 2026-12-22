import { renderOgCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";
import { EVENT_FALLBACK_IMAGE, EVENT_OG_IMAGE } from "@/lib/og-content";
import { getEventBySlug, getPhotosForEvent } from "@/lib/cms-content";

export const alt = "A TEDxNewy event, with the TEDxNewy logo";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/**
 * Built from the CMS row, so an event added in `/admin/events` gets a card with
 * no code change: a picked photo, then its hero image, then its first gallery
 * photo, then the house photo.
 */
export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return renderOgCard({ image: EVENT_FALLBACK_IMAGE });

  const image =
    EVENT_OG_IMAGE[slug] ??
    event.heroImageUrl ??
    (await getPhotosForEvent(event.id))[0]?.url ??
    EVENT_FALLBACK_IMAGE;

  return renderOgCard({ image, logo: event.kind === "flagship" ? "standard" : "salon" });
}

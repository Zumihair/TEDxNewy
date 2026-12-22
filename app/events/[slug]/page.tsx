import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { EventSection, GalleryTeaser } from "@/components/event";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import SpeakerCard from "@/components/SpeakerCard";
import EventTalkGrid from "@/components/EventTalkGrid";
import SpeakerCarousel from "@/components/SpeakerCarousel";
import SpeakerLineup from "@/components/SpeakerLineup";
import RecentEvents from "@/components/RecentEvents";
import TicketLink from "@/components/TicketLink";
import {
  getEventBySlug,
  getPhotosForEvent,
  getSpeakersWithTalksForEvent,
  getTalksForEvent,
  type CmsEvent,
} from "@/lib/cms-content";
import { eventYear } from "@/lib/talk-event";
import { SIGNAL_LIVE } from "@/lib/feature-flags";
import { absoluteUrl, clip, newcastlePlace, SITE } from "@/lib/seo";

// Re-fetch from Supabase every 60s so admin edits land live without redeploys.
export const revalidate = 60;

/** Title, date and venue first, then as much of the story as fits. */
function eventDescription(event: CmsEvent): string {
  const facts = [event.title, event.dateLabel, event.venue, "Newcastle"].filter(Boolean).join(", ");
  return clip(`${facts}. ${event.blurb ?? event.tagline ?? "A TEDxNewy event."}`);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event · TEDxNewy" };
  const year = eventYear(event.startsAt, event.dateLabel);
  const name = year && !event.title.includes(String(year)) ? `${event.title} ${year}` : event.title;
  const kind = event.kind === "flagship" ? "TEDx talks" : "TEDx event";
  return {
    title: `${name}: ${kind} in Newcastle · TEDxNewy`,
    description: eventDescription(event),
    alternates: { canonical: `/events/${event.slug}` },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  // If this event points somewhere else (a bespoke page or a ticket site),
  // send visitors straight there instead of showing the generated page.
  // Signal isn't public yet: land on /signature instead of the bespoke page.
  if (event.linkUrl === "/signal" && !SIGNAL_LIVE) {
    redirect("/signature");
  }
  if (event.linkUrl && event.linkUrl !== `/events/${event.slug}`) {
    redirect(event.linkUrl);
  }

  const [speakers, talks, photos] = await Promise.all([
    // With talks attached: a speaker's bio and talk video open in a modal on
    // this page (see components/SpeakerLineup.tsx), not on a separate index.
    getSpeakersWithTalksForEvent(event.id),
    getTalksForEvent(event.id),
    getPhotosForEvent(event.id),
  ]);

  const meta = [event.dateLabel, event.venue].filter(Boolean).join(" · ");
  // Signature events show speakers as a swipeable row, like /signal.
  const isFlagship = event.kind === "flagship";

  const isPast =
    event.status === "past" || (!!event.startsAt && Date.parse(event.startsAt) < Date.now());

  // Event structured data. Same shape /signal uses, generalised so every
  // event page (past or upcoming) is legible to search/AI crawlers, not
  // just the flagship ticket page. A past event still gets EventScheduled
  // (schema.org has no "already happened" status) — Google's Event rich
  // result only surfaces future/ongoing dates, but the markup itself still
  // tells any crawler what happened, where, and who spoke.
  const eventJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    url: `${SITE}/events/${event.slug}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    description: eventDescription(event),
    organizer: {
      "@type": "Organization",
      name: "TEDxNewy",
      url: SITE,
    },
  };
  // A label like "October 2025" has no day, so don't claim one.
  if (event.startsAt) {
    const dayShown = !event.dateLabel || /\b\d{1,2}\b/.test(event.dateLabel);
    eventJsonLd.startDate = dayShown ? event.startsAt : event.startsAt.slice(0, 7);
  }
  if (event.venue) {
    eventJsonLd.location = newcastlePlace(event.venue);
  }
  if (event.heroImageUrl) {
    eventJsonLd.image = absoluteUrl(event.heroImageUrl);
  }
  // No offer once the day has passed: nothing is on sale.
  if (event.ticketUrl && !isPast) {
    eventJsonLd.offers = {
      "@type": "Offer",
      url: event.ticketUrl,
      availability: "https://schema.org/InStock",
    };
  }
  if (speakers.length > 0) {
    eventJsonLd.performer = speakers.map((s) => ({
      "@type": "Person",
      name: s.name,
    }));
  }

  // The story, one paragraph per blank line in the source text.
  const story = event.blurb && (
    <EventSection title="The story">
      <div className="ev-lede space-y-4" style={{ marginTop: 0 }}>
        {event.blurb.split("\n\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </EventSection>
  );

  return (
    <>
      <BreadcrumbJsonLd name={event.title} path={`/events/${event.slug}`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />

      {/* The same joined hero as every other event page. */}
      <PageHero
        titleTop={event.title}
        intro={event.tagline ?? undefined}
        meta={
          <>
            {meta && <div className="text-[16px] font-semibold text-white">{meta}</div>}
            {event.ticketUrl && (
              <TicketLink
                href={event.ticketUrl}
                placement="Event page"
                target="_blank"
                rel="noreferrer"
                className="st-btn st-r mt-5"
              >
                {event.linkLabel ?? "Get tickets"}
              </TicketLink>
            )}
          </>
        }
        image={event.heroImageUrl ?? undefined}
        imageAlt={event.title}
      />

      {story}

      {/* Speakers: a swipeable row for Signature events, a grid otherwise. */}
      {speakers.length > 0 &&
        (isFlagship ? (
          <section className="st-wrap pb-10 md:pb-20">
            <SpeakerLineup speakers={speakers}>
              <SpeakerCarousel speakers={speakers} />
            </SpeakerLineup>
          </section>
        ) : (
          <EventSection title="Speakers">
            <SpeakerLineup speakers={speakers}>
              <div className="grid grid-cols-2 gap-x-2 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
                {speakers.map((s) => (
                  <SpeakerCard key={s.slug} speaker={s} />
                ))}
              </div>
            </SpeakerLineup>
          </EventSection>
        ))}

      {/* Talks */}
      {talks.length > 0 && (
        <EventSection title={isFlagship ? "Talks from the day" : "Talks from the night"}>
          <EventTalkGrid talks={talks} />
          <Link href="/talks" className="st-btn st-k mt-6 w-full gap-2 sm:mt-8 sm:w-auto">
            See the full talk archive
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </EventSection>
      )}

      {/* Photo gallery teaser */}
      {photos.length > 0 && (
        <GalleryTeaser
          title={isFlagship ? "Photos from the day" : "Photos from the night"}
          href={`/events/${event.slug}/gallery`}
          photos={photos}
        />
      )}

      {/* Live "recent events" band, shared with every other event page. */}
      <RecentEvents excludeSlug={event.slug} />
    </>
  );
}

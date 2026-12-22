import Link from "next/link";
import { motifFor } from "@/lib/programme-motif";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import EventRow, { EventsTitle } from "@/components/EventRow";
import {
  byDateAscending,
  eventHref,
  getEvents,
  type CmsEvent,
} from "@/lib/cms-content";
import { SIGNAL_LIVE } from "@/lib/feature-flags";

export const metadata = {
  alternates: { canonical: "/events" },
  title: "TEDx events in Newcastle, NSW: past and next · TEDxNewy",
  description:
    "Every TEDxNewy event in Newcastle, from our flagship day of TEDx talks to smaller Salons. Look back on 2026 and watch for news of 2027.",
};

// Re-fetch from Supabase every 60s so admin edits land live without redeploys.
export const revalidate = 60;

const KIND_LABEL: Record<CmsEvent["kind"], string> = {
  flagship: "Main stage",
  salon: "Salon event",
  special: "Salon event",
};

export default async function EventsPage() {
  const events = await getEvents();
  const upcoming = events
    .filter((e) => e.status === "announced")
    // Signal isn't public yet, so keep it out of "Coming up" until it is.
    .filter((e) => SIGNAL_LIVE || e.linkUrl !== "/signal")
    .sort(byDateAscending);
  const past = events.filter((e) => e.status === "past");

  return (
    <>
      <BreadcrumbJsonLd name="Events" path="/events" />
      <EventsTitle title="Every TEDxNewy event.">
            Our flagship main stage and our Salon events. Here is what we are
            building toward across the season, and the events that have already
            been.
      </EventsTitle>

      {/* Coming up */}
      {upcoming.length > 0 && (
        <section className="st-wrap pb-0 pt-10 md:pb-4 md:pt-20">
          <h2 className="mb-4 text-[34px] md:mb-6 leading-[1.05] md:text-[44px]">Coming up</h2>
          <div className="ev-list">
            {upcoming.map((e) => (
              <EventRow
                key={e.id}
                href={eventHref(e)}
                image={e.heroImageUrl ?? undefined}
                imageAlt={e.title}
                motif={motifFor(e)}
                label={e.shortDate ?? KIND_LABEL[e.kind]}
                labelAccent="red"
                title={e.title}
                meta={[e.dateLabel, e.venue].filter(Boolean).join(" · ")}
                description={e.tagline ?? e.blurb ?? undefined}
                linkLabel="Find out more"
              />
            ))}
          </div>
        </section>
      )}

      {/* Past events */}
      {past.length > 0 && (
        <section className="st-wrap pb-10 pt-10 md:pb-20 md:pt-20">
          <h2 className="mb-4 text-[34px] md:mb-6 leading-[1.05] md:text-[44px]">Past events</h2>
          <div className="ev-list">
            {past.map((e) => (
              <EventRow
                key={e.id}
                href={eventHref(e)}
                image={e.heroImageUrl ?? undefined}
                imageAlt={e.title}
                motif={motifFor(e)}
                label={e.shortDate ?? KIND_LABEL[e.kind]}
                labelAccent="neutral"
                title={e.title}
                meta={[e.dateLabel, e.venue].filter(Boolean).join(" · ")}
                description={e.tagline ?? e.blurb ?? undefined}
                linkLabel="Read about it"
              />
            ))}
          </div>
        </section>
      )}

      {(upcoming.length === 0 && past.length === 0) && (
        <section className="st-wrap py-20">
          <p className="text-[16px]">
            Events will appear here soon.
          </p>
        </section>
      )}

      <section className="st-wrap pb-20">
        <div className="st-t st-r st-soon">
          <img
            src="/brand/lockups/TEDxNewy-X-white.svg"
            alt=""
            aria-hidden
            className="st-ghost"
            style={{ width: 340, right: 210, top: -60, opacity: 0.15 }}
          />
          <div className="st-z">
            <h3>2027 is taking shape.</h3>
            <p>More salons, more community events, and our biggest day yet.</p>
          </div>
          <Link href="/subscribe" className="st-btn st-w st-z">
            Join the list
          </Link>
        </div>
      </section>
    </>
  );
}

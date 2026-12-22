import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import EventRow, { EventsTitle, EventsNext } from "@/components/EventRow";
import { byDateAscending, eventHref, getEvents } from "@/lib/cms-content";
import { SIGNAL_LIVE } from "@/lib/feature-flags";

export const metadata = {
  alternates: { canonical: "/signature" },
  title: "Signature Events · TEDxNewy",
  description:
    "TEDxNewy's Signature events are our flagship main stage, once a year: a full day of talks, speakers and performances. See what's next and revisit the years that came before it.",
};

// Re-fetch from Supabase every 60s so admin edits land live without redeploys.
export const revalidate = 60;

// Soonest first for the upcoming list.
export default async function SignaturePage() {
  const flagshipEvents = await getEvents({ kind: "flagship" });
  const upcoming = flagshipEvents
    .filter((e) => e.status === "announced")
    // Signal isn't public yet, so keep it out of "Coming up" until it is.
    .filter((e) => SIGNAL_LIVE || e.linkUrl !== "/signal")
    .sort(byDateAscending);
  const past = flagshipEvents.filter((e) => e.status === "past");

  return (
    <>
      <BreadcrumbJsonLd name="Signature Events" path="/signature" />
      <EventsTitle title="Signature Events">
            Once a year we bring everything into one room: a full day on our
            biggest stage, with our strongest lineup of speakers and
            performances. Signature is where TEDxNewy started, in 2024, and
            where the flagship event returns each October. Below is
            what&rsquo;s next, and every year that came before it.
      </EventsTitle>

      {/* Upcoming signature event (only shown when one is announced) */}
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
                label={e.shortDate ?? undefined}
                labelAccent="red"
                title={e.title}
                meta={[e.dateLabel, e.venue].filter(Boolean).join(" · ")}
                description={e.tagline ?? undefined}
                linkLabel="Find out more"
              />
            ))}
          </div>
        </section>
      )}

      {/* Past signature events */}
      {past.length > 0 && (
        <section className="st-wrap pb-10 pt-10 md:pb-20 md:pt-20">
          <h2 className="mb-4 text-[34px] md:mb-6 leading-[1.05] md:text-[44px]">Past signature events</h2>
          <div className="ev-list">
            {past.map((e) => (
              <EventRow
                key={e.id}
                href={eventHref(e)}
                image={e.heroImageUrl ?? undefined}
                imageAlt={e.title}
                label={e.shortDate ?? undefined}
                labelAccent="neutral"
                title={e.title}
                meta={[e.dateLabel, e.venue].filter(Boolean).join(" · ")}
                description={e.tagline ?? undefined}
                linkLabel="Read about it"
              />
            ))}
          </div>
        </section>
      )}

      <EventsNext title="Don’t miss what’s next.">
        Subscribe and we&rsquo;ll let you know the moment any new
            TEDxNewy event, big or small, is announced.
      </EventsNext>
    </>
  );
}

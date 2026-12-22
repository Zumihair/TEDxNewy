import { motifFor } from "@/lib/programme-motif";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import EventRow, { EventsTitle, EventsNext } from "@/components/EventRow";
import { byDateAscending, eventHref, getEvents } from "@/lib/cms-content";

export const metadata = {
  alternates: { canonical: "/salons" },
  title: "Salons · TEDxNewy",
  description:
    "TEDxNewy Salons are smaller, more experimental gatherings built around conversation and ideas, in the spirit of the great European salons. Three new Salons across 2026, each with its own format.",
};

// Re-fetch from Supabase every 60s so admin edits land live without redeploys.
export const revalidate = 60;

// Soonest first for the upcoming list.
export default async function SalonsPage() {
  // Salon events are the CMS "salon" and "special" kinds alike. The two with
  // their own pages are written out below, so they are not listed twice.
  const salonEvents = (await getEvents()).filter(
    (s) =>
      s.kind !== "flagship" &&
      !["youth-futures-lab", "60-second-talk-night"].includes(s.slug),
  );
  const upcoming = salonEvents
    .filter((s) => s.status === "announced")
    .sort(byDateAscending);
  const past = salonEvents.filter((s) => s.status === "past");

  return (
    <>
      <BreadcrumbJsonLd name="Salons" path="/salons" />
      <EventsTitle title="Salon Events">
            In 17th- and 18th-century Europe, influential hosts, often
            prominent women, held regular gatherings in their{" "}
            <em className="italic">salons</em>: evenings of conversation where
            philosophy, art, writing and politics were turned over in equal
            measure, at once social and intellectual. Our Salons borrow that
            spirit. They&rsquo;re smaller, more experimental gatherings built
            around ideas and the people thinking them through. The three coming
            across 2026 each take their own unique structure and format.
      </EventsTitle>

      {/* Upcoming salons (only shown when one is announced) */}
      {upcoming.length > 0 && (
        <section className="st-wrap pb-0 pt-10 md:pb-4 md:pt-20">
          <h2 className="mb-4 text-[34px] md:mb-6 leading-[1.05] md:text-[44px]">Coming up</h2>
          <div className="ev-list">
            {upcoming.map((s) => (
              <EventRow
                key={s.id}
                href={eventHref(s)}
                image={s.heroImageUrl ?? undefined}
                imageAlt={s.title}
                motif={motifFor(s)}
                label={s.shortDate ?? undefined}
                labelAccent="red"
                title={s.title}
                meta={[s.dateLabel, s.venue].filter(Boolean).join(" · ")}
                description={s.tagline ?? undefined}
                linkLabel="Find out more"
              />
            ))}
          </div>
        </section>
      )}

      {/* Past salons. The 60-Second Talk Night and Youth Futures Lab are both
          "special" in the events CMS, so neither flows into the salon list
          above; we surface them here explicitly alongside it. */}
      <section className="st-wrap pb-10 pt-10 md:pb-20 md:pt-20">
        <h2 className="mb-4 text-[34px] md:mb-6 leading-[1.05] md:text-[44px]">Past salons</h2>

        <div className="ev-list">
          <EventRow
            href="/youth-futures-lab"
            image="/images/youth-futures/yfl-card.webp"
            imageAlt="Students at the TEDxNewy Youth Futures Lab, NUspace City Campus"
            motif="scribble"
            label="7 August 2026"
            labelAccent="neutral"
            title="Youth Futures Lab"
            meta="Friday 7 August 2026 · NUspace City Campus"
            description="Around 75 high school students spent a day shaping and sharing ideas for a smarter, kinder Newcastle, at NUspace, University of Newcastle."
            linkLabel="Read about it"
          />
          <EventRow
            href="/60-second-talk-night"
            image="/images/talk-night/connecting-1.webp"
            imageAlt="Attendees connecting at the TEDxNewy 60-Second Talk Night, The Base, Newcastle West"
            motif="waves"
            label="16 July 2026"
            labelAccent="neutral"
            title="60-Second Talk Night"
            meta="Thursday 16 July 2026 · The Base, Newcastle West"
            description="Our second Salon of 2026: seventeen Novocastrians, one idea each, sixty seconds to share it."
            linkLabel="Read about it"
          />
          {past.map((s) => (
            <EventRow
              key={s.id}
              href={eventHref(s)}
              image={s.heroImageUrl ?? undefined}
              imageAlt={s.title}
              motif={motifFor(s)}
              label={s.shortDate ?? undefined}
              labelAccent="neutral"
              title={s.title}
              meta={[s.dateLabel, s.venue].filter(Boolean).join(" · ")}
              description={s.tagline ?? undefined}
              linkLabel="Read about it"
            />
          ))}
        </div>
      </section>

      <EventsNext title="More salons across the year.">
        More Salons are coming across the 2026 season. Subscribe and
            we&rsquo;ll let you know the moment the next one is announced.
      </EventsNext>
    </>
  );
}

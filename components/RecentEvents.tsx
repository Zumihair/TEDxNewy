import Link from "next/link";
import { motifFor } from "@/lib/programme-motif";
import PastEventCard from "@/components/PastEventCard";
import { eventHref, getEvents } from "@/lib/cms-content";

/**
 * "Check out our recent events" — the shared closing band on every event page.
 *
 * The whole point is that it is LIVE: it reads the three most recent past
 * events straight from `cms_events`, so marking an event Past in
 * `/admin/events` updates every event page at once. Nobody has to go and edit
 * a hardcoded list when a new event happens, which is exactly what used to go
 * stale.
 *
 * Wired into the generic `/events/[slug]` template and each of the hand-built
 * event pages (they don't inherit shared sections from the template). If you
 * add another bespoke event page, add this to it too.
 */

export default async function RecentEvents({
  excludeSlug,
  variant = "band",
}: {
  /** The event being viewed, so a page never lists itself. */
  excludeSlug?: string;
  /**
   * "band" paints its own dark surface, for pages that end on white.
   * "inline" stays transparent, for pages already on a dark background
   * (/signal) so it doesn't stack a second background on top.
   */
  variant?: "band" | "inline";
}) {
  const past = await getEvents({ status: "past" });
  const recent = past.filter((e) => e.slug !== excludeSlug).slice(0, 3);

  // Nothing to show (Supabase unreachable, or this is the only event) is a
  // reason to render nothing, never an empty heading.
  if (recent.length === 0) return null;

  const dark = variant === "band";

  return (
    <section
      className={
        dark
          ? "relative overflow-hidden bg-[#000000] text-white"
          : "relative border-t border-white/10 text-white"
      }
    >
      <div className="st-wrap py-10 md:py-20">
        <h2 className="text-[34px] leading-[1.05] text-white md:text-[44px]">
          Check out our recent events
        </h2>

        <ul className="mt-5 grid grid-cols-1 gap-x-2 gap-y-2 md:mt-8 md:grid-cols-3 md:gap-y-6">
          {recent.map((e) => (
            <li key={e.id}>
              <PastEventCard
                href={eventHref(e)}
                image={e.heroImageUrl ?? undefined}
                imageAlt={e.title}
                motif={motifFor(e)}
                date={e.dateLabel ?? e.shortDate ?? ""}
                title={e.title}
                subtitle={e.venue ?? undefined}
              />
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-2 md:mt-8">
          <Link href="/events" className="st-btn st-r">
            All events
          </Link>
          <Link href="/signature" className="st-btn st-o text-white">
            Signature events
          </Link>
          <Link href="/salons" className="st-btn st-o text-white">
            Salons
          </Link>
        </div>
      </div>
    </section>
  );
}

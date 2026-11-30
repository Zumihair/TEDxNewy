import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import MeetEmbed from "../../MeetEmbed";

// Private booking pages, shared by Will only. Never indexed, never linked from
// the site, left out of sitemap.ts and robots.txt. Indexing is blocked three
// ways: the meta tag below, an X-Robots-Tag header (next.config.js) and the
// absence of any link. Each page is ONE Cal.com event at ONE fixed duration;
// the brand tag (metadata[brand]=tedx) is fixed by the page, see MeetEmbed.
const PAGES: Record<string, { minutes: number }> = {
  "remote-15": { minutes: 15 },
  "remote-30": { minutes: 30 },
  "remote-60": { minutes: 60 },
};

export const metadata: Metadata = {
  title: "Book a time · TEDxNewy",
  description: "Book a time to meet with Will from TEDxNewy.",
  robots: { index: false, follow: false, nocache: true },
};

export default async function MeetPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ days?: string }>;
}) {
  const { slug } = await params;
  const { days } = await searchParams;
  const page = PAGES[slug];
  if (!page) notFound();
  // Weekday availability by default; ?days=7 uses the seven day type.
  // Fixed-length Cal event types, one per duration (length is set in Cal).
  const eventSlug =
    days === "7" ? `remote-7day-${page.minutes}` : `remote-${page.minutes}`;
  return (
    <>
      <PageHero
        titleTop="Book a time with Will."
        intro="Pick a time that suits you. A confirmation email will arrive after booking with a meeting link."
      />
      <section className="bg-white pb-20 md:pb-28">
        <div className="mx-auto max-w-[1100px] px-5 md:px-6">
          <MeetEmbed calLink={`bvrrry/${eventSlug}`} />
        </div>
      </section>
    </>
  );
}

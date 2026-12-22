import { Suspense } from "react";
import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { getEvents, getSpeakersWithTalks, getTalks } from "@/lib/cms-content";
import { getTotalTalkViews, millions, TED_COM_VIEWS } from "@/lib/talk-views";
import SpeakerLineup from "@/components/SpeakerLineup";
import WatchClient, { LibraryTitle } from "./WatchClient";
import "./talks.css";

export const metadata = {
  alternates: { canonical: "/talks" },
  title: "Talks · TEDxNewy",
  description:
    "Talks from TEDxNewy and TEDxCooksHill: Signal (2026), Reframe (2025) and the full Beyond Boundaries (2024) archive.",
};

// Re-fetch from Supabase every 60s so admin edits land live without redeploys
export const revalidate = 60;

export default async function WatchPage() {
  // Speakers come along so "More about the speaker" inside a talk can open
  // their bio in place, now that the /speakers index is retired.
  const [talks, speakers, events, totalViews] = await Promise.all([
    getTalks(),
    getSpeakersWithTalks(),
    getEvents(),
    getTotalTalkViews(),
  ]);
  const total = talks.length;
  // Same count the mission page uses: every dated event that has already happened.
  const staged = events.filter((e) => e.startsAt && Date.parse(e.startsAt) < Date.now()).length;
  // Same figure as the homepage: the live YouTube total plus Maggie's talk on TED.com.
  const views = totalViews != null ? millions(totalViews + TED_COM_VIEWS) : null;

  const portraits: Record<string, string> = {};
  for (const sp of speakers) if (sp.image) portraits[sp.slug] = sp.image;

  return (
    <>
      <BreadcrumbJsonLd name="Talks" path="/talks" />
      <SpeakerLineup speakers={speakers}>
        <Suspense
          fallback={
            <section className="st-lib st-top min-h-[80vh]">
              <div className="st-wrap">
                <LibraryTitle />
              </div>
            </section>
          }
        >
          <WatchClient talks={talks} portraits={portraits} />
        </Suspense>
      </SpeakerLineup>

      <div className="st-wrap pb-16">
        <p className="mb-2 text-[16px] font-semibold">
          {total} talks online · {staged} events staged
          {views ? ` · ${views.value}${views.suffix} total views` : ""}
        </p>
        {/* Subscribe nudge */}
        <section className="st-t st-r flex flex-col items-start justify-between gap-6 px-6 py-10 md:flex-row md:items-center md:px-10">
          <h2 className="text-[34px] leading-[1.05] md:text-[44px]">
            Be first to hear about 2027
          </h2>
          <Link href="/subscribe" className="st-btn st-w">
            Join the list
          </Link>
        </section>
      </div>
    </>
  );
}

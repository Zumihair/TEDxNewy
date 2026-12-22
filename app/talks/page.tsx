import { Suspense } from "react";
import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { getEvents, getSpeakersWithTalks, getTalks } from "@/lib/cms-content";
import { getTalkPopularity, getTotalTalkViews, millions, TED_COM_VIEWS } from "@/lib/talk-views";
import { getTalkThumbs } from "@/lib/talk-thumbs";
import SpeakerLineup from "@/components/SpeakerLineup";
import TalkThumb from "@/components/TalkThumb";
import WatchClient, { LibraryTitle } from "./WatchClient";
import "./talks.css";

export const metadata = {
  alternates: { canonical: "/talks" },
  title: "Watch TEDx talks from Newcastle speakers · TEDxNewy",
  description:
    "Watch TEDx talks from Newcastle: Signal 2026, Reframe 2025 and Beyond Boundaries 2024, including talks filmed under our old name, TEDxCooksHill.",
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
  const [popular, thumbs] = await Promise.all([
    getTalkPopularity(talks),
    getTalkThumbs(talks.map((t) => t.youtubeId)),
  ]);
  const total = talks.length;
  // Same count the mission page uses: every dated event that has already happened.
  const staged = events.filter((e) => e.startsAt && Date.parse(e.startsAt) < Date.now()).length;
  // Same figure as the homepage: the live YouTube total plus Maggie's talk on TED.com.
  const views = totalViews != null ? millions(totalViews + TED_COM_VIEWS) : null;

  return (
    <>
      <BreadcrumbJsonLd name="Talks" path="/talks" />
      <SpeakerLineup speakers={speakers}>
        <Suspense
          fallback={
            <section className="st-lib st-top tk-wait min-h-[80vh]">
              <div className="st-wrap">
                <LibraryTitle />
              </div>
              {/* Server rendered links to every talk, shown until the library loads. */}
              <ul className="st-wrap tk-grid mt-10">
                {talks.map((t) => (
                  <li key={t.id} className="tk-item">
                    <a href={`/talks?talk=${t.speakerSlug ?? t.id}`} className="tk-card">
                      <TalkThumb thumb={thumbs[t.youtubeId]} />
                      <h3>{t.title}</h3>
                      <span className="tk-who">
                        {t.speaker} · {t.year}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          }
        >
          <WatchClient talks={talks} thumbs={thumbs} popular={popular} />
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

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SubmitLockForm from "@/components/SubmitLockForm";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import PhotoFill from "@/components/PhotoFill";
import PageHero from "@/components/PageHero";
import { EventSection, GalleryTeaser } from "@/components/event";
import PartnerTiers from "@/components/PartnerTiers";
import IllustrationCarousel from "@/components/IllustrationCarousel";
import ActivatingCollage from "@/components/ActivatingCollage";
import SpeakerCarousel from "@/components/SpeakerCarousel";
import SpeakerLineup from "@/components/SpeakerLineup";
import RecentEvents from "@/components/RecentEvents";
import EventTalkGrid from "@/components/EventTalkGrid";
import {
  getEvents,
  getPhotosForEvent,
  getSpeakersWithTalksForEvent,
  getTalksForEvent,
  type SpeakerWithTalk,
} from "@/lib/cms-content";
import {
  SIGNAL_ACTIVATING_LEADERS,
  SIGNAL_ACTIVATING_PARTNERS,
  SIGNAL_COMMUNITY_PARTNERS,
  SIGNAL_SPEAKERS_REMOVED,
} from "@/lib/signal-content";

/**
 * Signal, after the day (24 October 2026). This page used to be the ticket
 * sale page: tiers, waitlist, FAQ, sold-out banner. All of that is gone, and
 * it is in git history if a future flagship wants the shape back. What is
 * here now follows the past flagship pages (Reframe, Beyond Boundaries, see
 * app/events/[slug]): artwork hero, the story, the speakers, then thank-yous.
 * The "Watch" section after the speakers lists the Signal talks from the CMS.
 */

const HERO_PHOTO =
  "https://ob67nrhuhoyfvgao.public.blob.vercel-storage.com/event-photos/signal-2026/signal-2026_013.webp";

export const metadata = {
  alternates: { canonical: "/signal" },
  title: "Signal 2026: TEDx talks and speakers, Newcastle · TEDxNewy",
  description:
    "Signal was TEDxNewy's flagship 2026 event, held on 24 October at the Conservatorium of Music, Newcastle. Meet the speakers and watch the day back.",
};

// Re-fetch from Supabase every 60s so admin edits (speakers) land live.
export const revalidate = 60;

function ArtistCard() {
  return (
    <>
      <div className="mb-3 text-[20px] font-bold text-black">
        2026 TEDxNewy Artist
      </div>
      <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-md)] bg-[#f1f1f1]">
        <PhotoFill
          src="/images/signal-authenticity-artwork.webp"
          alt="Authenticity, an artwork by Jenni Jean: rows of red fingerprints on a dark red canvas, with one gold print among them."
          sizes="(min-width: 768px) 360px, 100vw"
          hoverZoom={false}
        />
      </div>
      <div className="mt-4 font-sans text-[18px] font-medium tracking-[-0.01em] text-[#000000]">
        Jenni Jean
      </div>
      <p className="mt-2 text-[16px] leading-[1.65] text-[#222]">
        Jenni&rsquo;s artwork, Authenticity, won our artist call-out and
        was with us all day. Thank you, Jenni, for your submission.
      </p>
      <a
        href="https://jennijeanart.com.au"
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 text-[16px] font-bold text-[#e62b1e] min-h-[44px]"
      >
        See more of Jenni&rsquo;s work
        <ArrowRight className="h-4 w-4" strokeWidth={2} />
      </a>
    </>
  );
}

/** Live illustrations by Sketch It Live (Alex Wegner), drawn during the talks.
 *  Files are 1600x900 JPEGs in public/images/signal-illustrations. */
const ILLUSTRATIONS = [
  { file: "beth", name: "Beth Gwalter", topic: "Regret and grief, the unlived life, sliding doors" },
  { file: "jacob", name: "Jacob Ure", topic: "Place, short form video and bringing history into community" },
  { file: "kelvin", name: "Professor Kelvin Kong AM", topic: "Hearing loss, muku and the sound of silence" },
  { file: "william", name: "William Krause", topic: "Virtue signalling, from doing good to looking good" },
  { file: "chloe", name: "Chloe McGovern", topic: "Shame should be for the perpetrators" },
  { file: "mel", name: "Melissa Histon", topic: "Who are you ready to become next?" },
  { file: "sam", name: "Sam Watson", topic: "Where is your motivation pointing?" },
] as const;

export default async function SignalPage() {
  const flagshipEvents = await getEvents({ kind: "flagship" });
  const signalEvent = flagshipEvents.find((e) => e.slug === "signal-2026");
  const cmsSpeakers = signalEvent
    ? await getSpeakersWithTalksForEvent(signalEvent.id)
    : [];

  const [photos, talks] = signalEvent
    ? await Promise.all([
        getPhotosForEvent(signalEvent.id),
        getTalksForEvent(signalEvent.id),
      ])
    : [[], []];

  // Peter Richardson is out (hidden by slug in lib/signal-content.ts); the
  // student speakers are ordinary cms_speakers rows linked to the event.
  const speakers: SpeakerWithTalk[] = cmsSpeakers.filter(
    (s) => !SIGNAL_SPEAKERS_REMOVED.has(s.slug),
  );
  const activating = [...SIGNAL_ACTIVATING_LEADERS, ...SIGNAL_ACTIVATING_PARTNERS];

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "Signal · TEDxNewy 2026",
    url: "https://tedxnewy.com.au/signal",
    startDate: "2026-10-24T13:30:00+11:00",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: "Conservatorium of Music",
      address: "Corner Laman Street and Auckland Street, Newcastle NSW 2300",
    },
    image: "https://tedxnewy.com.au/images/signal-authenticity-artwork.webp",
    description:
      "TEDxNewy's flagship 2026 event: talks, performances and a room full of curious people.",
    performer: speakers.map((s) => ({ "@type": "Person", name: s.name })),
    organizer: {
      "@type": "Organization",
      name: "TEDxNewy",
      url: "https://tedxnewy.com.au",
    },
  };

  return (
    <>
      <BreadcrumbJsonLd name="Signal" path="/signal" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />

      {/* HERO: title tile beside the stage photo. */}
      <PageHero
        titleTop="Signal"
        intro="Thank you for being part of it."
        meta={
          <div className="text-[16px] font-semibold leading-[1.7] text-white">
            Saturday 24 October 2026 · Conservatorium of Music
            <br />
            {speakers.length} Speakers
          </div>
        }
        image={HERO_PHOTO}
        imageAlt="The TEDxNewy letters and red circle on the Signal stage at the Conservatorium of Music, in front of a wall of red light."
      />

      {/* THE STORY + THE ARTIST: two columns at 2:1 on desktop. */}
      <section className="st-wrap ev-sec">
        <div className="grid gap-2 md:grid-cols-3">
          <div className="st-t st-g p-6 md:col-span-2 md:p-10">
            <h2 className="ev-h2">The story</h2>
            <div className="ev-lede space-y-4">
              <p>
                Signal was a room full of curious people at the Conservatorium of
                Music, with talks, performances and a lot of conversation in
                between. People from different industries, backgrounds and
                generations came together for one afternoon of ideas.
              </p>
              <p>
                Two sessions of talks, a fireside chat with our TEDxNewy Artist
                for 2026, student speakers and drinks in the foyer to finish.
                Thank you to everyone who came, to our speakers, and to the
                partners and volunteers who made it happen.
              </p>
            </div>
            <div className="st-t mt-6 bg-white p-5 md:mt-10 md:p-6">
              <p className="text-[16px] font-semibold text-[#555]">
                Signal was made possible thanks to the generosity of
              </p>
              <div className="mt-8">
                <PartnerTiers variant="light" scale={1} supportingInRow align="left" />
              </div>
            </div>
          </div>
          <aside className="st-t st-g hidden p-6 md:block">
            <ArtistCard />
          </aside>
        </div>
      </section>

      {/* THE SPEAKERS */}
      <section className="bg-white">
        <div className="st-wrap pb-10 md:pb-20">
          <SpeakerLineup speakers={speakers}>
            <SpeakerCarousel speakers={speakers} />
          </SpeakerLineup>
        </div>
      </section>

      {/* WATCH: the Signal talks, in the same grid the other event pages use
          (components/EventTalkGrid). Talks show here once they are rows in
          cms_talks linked to the signal-2026 event; until the first one is,
          the "coming soon" tile stands in. */}
      <EventSection title="Talks from the day">
        {talks.length > 0 ? (
          <>
            <EventTalkGrid talks={talks} phoneHidden={["Kelvin Kong"]} />
            <Link href="/talks" className="st-btn st-k mt-6 w-full gap-2 sm:mt-8 sm:w-auto">
              See the full talk archive
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </>
        ) : (
          <div className="st-t st-g p-6 text-[16px] leading-[1.65] md:p-10 md:text-[18px]">
            The talks from Signal are coming soon. We&rsquo;ll add each one here
            as it goes live.
          </div>
        )}
      </EventSection>

      {/* LIVE ILLUSTRATIONS: drawn during the talks by Sketch It Live. */}
      <EventSection>
        <IllustrationCarousel
          items={ILLUSTRATIONS}
          title="Signal, drawn live."
          intro={
            <>
              Alex Wegner from{" "}
              <a
                href="https://www.sketchitlive.com.au"
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#e62b1e] underline underline-offset-4"
              >
                Sketch It Live
              </a>{" "}
              illustrated every talk as it happened on stage. Here is each one.
            </>
          }
        />
        <a
          href="https://www.sketchitlive.com.au"
          target="_blank"
          rel="noreferrer"
          className="st-btn st-k mt-8 w-full gap-2 sm:w-auto"
        >
          Learn more about Sketch It Live
          <ArrowRight className="h-4 w-4" strokeWidth={2.25} />
        </a>
      </EventSection>

      {/* PHOTOS: teaser + link to the full gallery once photos are
          published; falls back to the "coming soon" note until then. */}
      {photos.length > 0 ? (
        <GalleryTeaser
          title="Photos from the day."
          intro="Captured by our media partner Newy Digital. Browse and download the full set."
          href="/events/signal-2026/gallery"
          photos={photos}
        />
      ) : (
        <EventSection
          title="Photos from the day are coming soon."
          intro={"Our media partner Newy Digital captured Signal, and their photos will be live here very soon."}
        />
      )}

      {/* THE ARTIST, phone only: sits under the photos from the day. On
          desktop the artist is the second column beside the story. */}
      <section className="st-wrap pb-10 md:hidden">
        <div className="st-t st-g p-6">
          <ArtistCard />
        </div>
      </section>

      {/* ACTIVATING PARTNERS: black band with the collage. */}
      <section className="st-theatre">
        <div className="st-wrap py-10 md:py-20">
          <h2 className="ev-h2 text-white">Activating partners</h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#d6d6d6] md:text-[18px]">
            The businesses and organisations who brought the foyer and the day
            to life.
          </p>
          <div className="mt-6 md:mt-10">
            <ActivatingCollage partners={activating} />
          </div>
        </div>
      </section>

      {/* THANKS */}
      <EventSection
        title="Community partners"
        intro="The restaurants, bars, cafes and hotels that backed our event week with offers and unique TEDx themed specials."
      >
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {SIGNAL_COMMUNITY_PARTNERS.map((name) => (
            <li key={name} className="st-t st-g flex items-center px-4 py-3 text-[16px] md:p-5 font-bold leading-[1.3] text-black md:text-[18px]">
              {name}
            </li>
          ))}
        </ul>
        <Link href="/sponsors" className="st-btn st-o mt-8 w-full gap-2 sm:w-auto">
          See all our partners
          <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </EventSection>

      <RecentEvents excludeSlug={signalEvent?.slug} />

      {/* STAY IN THE LOOP: red, so it reads apart from the footer below it. */}
      <section id="stay" className="st-r">
        <div className="st-wrap py-10 md:py-20">
          <h2 className="ev-h2 text-white">Be first to hear what&rsquo;s next.</h2>
          <p className="mt-4 text-[16px] leading-[1.65] md:text-[18px]">
            Leave your email and we&rsquo;ll send the photos and video from
            Signal, then the next event.
          </p>
          <SubmitLockForm
            action="/api/subscribe"
            method="post"
            className="mt-8 flex max-w-[480px] flex-col gap-2"
          >
            <input type="hidden" name="source" value="signal-recap" />
            <label htmlFor="signal-recap-email" className="sr-only">
              Email address
            </label>
            <input
              id="signal-recap-email"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="h-[54px] w-full rounded-[6px] bg-white px-4 text-[16px] text-black placeholder:text-[#666] focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button type="submit" className="st-btn st-k gap-2">
              Keep me posted
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>
            <p className="text-[14px]">
              By entering your email, you agree to receive marketing emails
              from TEDxNewy. You can unsubscribe at any time.
            </p>
          </SubmitLockForm>
        </div>
      </section>
    </>
  );
}

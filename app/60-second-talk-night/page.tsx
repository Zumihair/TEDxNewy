import { ArrowRight, Calendar, Clock, MapPin, Mic, Timer } from "lucide-react";
import PageHero from "@/components/PageHero";
import PhotoFill from "@/components/PhotoFill";
import {
  EventVideo,
  EventIntro,
  EventSection,
  PhotoBand,
  PhotoRow,
  GalleryTeaser,
  EventCallout,
} from "@/components/event";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { salonEventJsonLd } from "@/lib/seo";
import RecapVideo from "@/components/RecapVideo";
import SoundWaves from "@/components/SoundWaves";
import SixtySecondRing from "@/components/SixtySecondRing";
import { getEventBySlug, getPhotosForEvent } from "@/lib/cms-content";
import RecentEvents from "@/components/RecentEvents";

export const metadata = {
  alternates: { canonical: "/60-second-talk-night" },
  title: "60-Second Talk Night 2026 in Newcastle: recap · TEDxNewy",
  description:
    "Seventeen Novocastrians shared one idea each in 60 seconds at The Base, Newcastle West, on 16 July 2026. See the speakers, ideas and photos.",
};

const EVENT_JSON_LD = salonEventJsonLd({
  name: "60-Second Talk Night",
  path: "/60-second-talk-night",
  startDate: "2026-07-16T18:00:00+10:00",
  endDate: "2026-07-16T20:00:00+10:00",
  venue: "The Base, Newcastle West",
  image: "/images/talk-night/connecting-3.webp",
  description: metadata.description,
});

const DETAILS: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}[] = [
  { Icon: Calendar, label: "Date", value: "Thursday 16 July 2026" },
  { Icon: Clock, label: "Time", value: "6:00pm to 8:00pm" },
  { Icon: MapPin, label: "Venue", value: "The Base, Newcastle West" },
  { Icon: Mic, label: "Format", value: "17 speakers · 60 seconds each" },
];

/**
 * Talks from the night, in the order speakers took the stage. Topics are
 * lightly tidied from the speakers' own submissions.
 */
const TALKS: { speaker: string; topic: string }[] = [
  {
    speaker: "Sam Watson",
    topic:
      "When you understand that you are always motivated, all of your behaviour begins to make perfect sense.",
  },
  {
    speaker: "Shane Williams",
    topic:
      "To value skills the way we value sport, we need both a grassroots pathway, where kids discover hands-on skills in their community, and a hero pathway, where our best tradespeople and makers are celebrated on the world stage.",
  },
  {
    speaker: "Danielle Godfrey",
    topic:
      "How politeness is putting women in danger, and what we should teach instead.",
  },
  {
    speaker: "Tracey Hamilton",
    topic:
      "It's the end of the world as we know it, but I feel fine: finding agency in flux.",
  },
  {
    speaker: "Michelle Heaton",
    topic: "How to build a better life: three lessons I learnt from my staffy.",
  },
  {
    speaker: "Lisa Keevill",
    topic:
      "We build structured transition pathways for leaving the military, the police or a career. So why do we treat the end of a decades-long marriage as something to simply move on from?",
  },
  {
    speaker: "Mel Sebastian",
    topic:
      "A diagnosis of autism or ADHD can open doors, but it can also quietly close them. Why support shouldn't depend on disclosure.",
  },
  {
    speaker: "Mathew Fox",
    topic:
      "A self-help book inspired by my brother, who had Down syndrome, reimagined as an AI coach in your pocket, guiding people from insight to action. Most of us know what to do, we just need someone beside us to help us do it.",
  },
  {
    speaker: "Melissa Horvat",
    topic: "Design is dead... or is it?",
  },
  {
    speaker: "Caroline De Vries",
    topic:
      "Climate change is only possible with social climate change at its foundation.",
  },
  {
    speaker: "Tricia Martin",
    topic:
      "We license people to drive because a car can cause harm. Smartphones are the most sophisticated psychological tools in history, so the next L-plates shouldn't be for roads, but for algorithms, with parents getting licensed first.",
  },
  {
    speaker: "Dave Connett",
    topic:
      "The key to overcoming victimhood is to give its thoughts no oxygen, and to be disciplined in replacing them with something far better.",
  },
  {
    speaker: "Angelo Piccione",
    topic:
      "Deep purpose is what gives ordinary people the courage to attempt extraordinary things before they know they're possible.",
  },
  {
    speaker: "Ryan Lynch",
    topic:
      "The future of work isn't humans versus AI. It's humans becoming stewards of AI agents, using taste, judgement and responsibility to guide the machines that do the doing.",
  },
  {
    speaker: "Shonavee Simpson-Anderson",
    topic:
      "SEO isn't a skill, it's a framework, and it's powerful enough to bridge knowledge gaps for every kind of digital professional.",
  },
  {
    speaker: "Annelise Dixon",
    topic:
      "A community-led movement connecting Newcastle's mental health and suicide prevention resources, helping people find the right support at the right time.",
  },
  {
    speaker: "Declan Edwards",
    topic:
      "Measuring a society's success through GDP and the economy alone is crippling our development.",
  },
];

const PARTNER = {
  name: "The Base Health",
  label: "Venue Partner",
  url: "https://www.thebasehealth.com.au/",
  blurb:
    "A wellbeing space in the heart of Newcastle, connecting our community with the range of services and supports that matter so much right now.",
  services: [
    "Psychology",
    "Family counselling",
    "Nature therapy",
    "Adventure therapy",
    "Art therapy",
    "And more...",
  ],
};

export default async function TalkNightPage() {
  const event = await getEventBySlug("60-second-talk-night");
  const photos = event ? await getPhotosForEvent(event.id) : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EVENT_JSON_LD) }}
      />
      <BreadcrumbJsonLd
        name="60-Second Talk Night"
        path="/60-second-talk-night"
      />

      <PageHero
          titleTop="60-Second Talk Night"
          intro={
            <>
              Our second Salon of 2026, held on Thursday 16 July at The Base,
              Newcastle West. An intimate evening where Novocastrians took the
              stage, or a seat, to share and hear ideas, each in just 60 seconds.
              One idea. One minute. One audience.
            </>
          }
      />

      <EventVideo name="talk-night-banner" />

      <EventIntro details={DETAILS} title="Everyone has an idea worth a minute.">
              <p>
                The 60-Second Talk Night stripped talks back to their core: a
                single idea, shared simply. No slide deck, no pressure. Just a
                speaker, the stage and 60 seconds to share an idea, insight,
                story or perspective that mattered to them.
              </p>
              <p>
                Seventeen speakers each took their minute, then the room stayed
                on to connect and unpack the ideas together. For many it was the
                easiest way to step onto a TEDx stage for the very first time.
              </p>
      </EventIntro>

      {/* PHOTO: wide establishing shot of the room mingling */}
      <EventSection>
        <PhotoBand
          src="/images/talk-night/connecting-3.webp"
          alt="Attendees connecting among the plants and bookshelves at The Base, Newcastle West."
          caption="Before a word was said on stage, the room was already talking."
        />
      </EventSection>

        {/* ONE MINUTE — dark theatrical band with the looping 60s ring */}
        <section className="relative overflow-hidden bg-black text-white">
          <SoundWaves
            variant="light"
            className="pointer-events-none absolute inset-0 opacity-[0.16]"
          />
          <div className="st-wrap relative z-10 py-14 md:py-20">
            <div className="grid items-center gap-12 md:grid-cols-[1.3fr_1fr] md:gap-16">
              <div>
                <h2 className="ev-h2 text-white">
                  One idea. One minute. One audience.
                </h2>
                <p className="mt-6 text-[16px] leading-[1.7] text-white/80 md:text-[17.5px]">
                  Sixty seconds was barely enough time to be nervous. That was
                  the point. Long enough to land one honest idea, and short
                  enough that anyone could find the courage to stand up and
                  share it. Seventeen times over, the room heard something new.
                </p>
              </div>
              <div className="flex justify-center md:justify-end">
                <SixtySecondRing size={240} />
              </div>
            </div>
          </div>
        </section>

        {/* MOMENTS FROM THE NIGHT */}
      <section className="st-wrap ev-sec">
        <PhotoRow
          items={[
            {
              src: "/images/talk-night/sign.webp",
              alt: "The TEDxNewy 'Ideas change everything' sign greeting the room at the door.",
            },
            {
              src: "/images/talk-night/audience.webp",
              alt: "The room settled into The Base's vintage armchairs and sofas, listening in.",
            },
            {
              src: "/images/talk-night/connecting-2.webp",
              alt: "Attendees connecting after the talks wrapped for the night.",
            },
          ]}
        />
      </section>

      {/* SPEAKERS AND TOPICS */}
      <EventSection
        title="The speakers and their ideas."
        intro="Seventeen Novocastrians took the stage, in the order below. Here is what they came to say."
      >
          <div className="grid gap-2 md:grid-cols-2">
            {TALKS.map((t, i) => (
              <article
                key={`${t.speaker}-${i}`}
                className="flex items-start gap-4 st-t st-g p-6 md:p-7"
              >
                <span
                  className="tabular w-9 shrink-0 text-right font-sans text-[26px] font-bold leading-none text-[#e62b1e]"
                  style={{ fontVariationSettings: '"opsz" 144' }}
                  aria-hidden
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-sans text-[20px] leading-[1.25] tracking-[-0.01em] text-[#000000]">
                    {t.speaker}
                  </h3>
                  <p className="mt-2 text-[16px] leading-[1.6] text-[#222]">
                    {t.topic}
                  </p>
                </div>
              </article>
            ))}
          </div>
      </EventSection>

      {/* SIXTY SECOND SPEAKERS: a side-by-side pair */}
      <EventSection>
        <PhotoRow
          columns={2}
          items={[
            {
              src: "/images/talk-night/speaker-1.webp",
              alt: "Mathew Fox mid-flow, mic in hand, during his sixty seconds on stage.",
              caption: "60 Second Speaker: Mathew Fox",
            },
            {
              src: "/images/talk-night/speaker-2.webp",
              alt: "Tricia Martin mid-flow, mic in hand, during her sixty seconds on stage.",
              caption: "60 Second Speaker: Tricia Martin",
            },
          ]}
        />
      </EventSection>

      {/* PARTNER */}
      <EventSection
        title="With thanks to our venue partner."
        intro="TEDxNewy is volunteer-run and not-for-profit. Salon 2 was made possible by The Base Health, who opened their doors for the night."
      >
        <a
          href={PARTNER.url}
          target="_blank"
          rel="noopener noreferrer"
          className="grid gap-2 md:grid-cols-2"
        >
          <div className="st-t min-h-[260px] bg-[#f1f1f1] md:min-h-[420px]">
            <PhotoFill
              src="/images/talk-night/venue-integration.webp"
              alt=""
              sizes="(min-width: 768px) 50vw, 100vw"
              hoverZoom={false}
            />
          </div>
          <div className="st-t st-g p-6 md:p-10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/partners/the-base.webp"
              alt="The Base Integrated Health and Community Centre logo"
              className="h-32 w-auto"
            />
            <div className="mt-6 text-[16px] font-bold text-[#e62b1e]">{PARTNER.label}</div>
            <h3 className="mt-2 font-sans text-[34px] text-black">{PARTNER.name}</h3>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#222] md:text-[18px]">{PARTNER.blurb}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {PARTNER.services.map((s) => (
                <li key={s} className="rounded-[6px] bg-white px-3 py-2 text-[14px] font-semibold text-black">
                  {s}
                </li>
              ))}
            </ul>
            <span className="mt-6 flex min-h-[44px] items-center gap-1.5 text-[16px] font-bold text-black">
              Visit site
              <ArrowRight className="h-4 w-4 text-[#e62b1e]" strokeWidth={2.25} />
            </span>
          </div>
        </a>
      </EventSection>

      {/* RECAP VIDEO: click to play (has audio) */}
      <EventSection title="Sixty seconds, seventeen times over.">
        <RecapVideo
          src="/video/talk-night-recap.mp4"
          poster="/video/talk-night-recap-poster.jpg"
          caption="TEDxNewy Salon 2 · 60-Second Talk Night · 16 July 2026 · The Base, Newcastle West"
        />
      </EventSection>

      {photos.length > 0 && (
        <GalleryTeaser
          title="Photos from the night."
          intro="Every speaker, every sixty seconds, every conversation after. Browse and download the full set."
          href="/events/60-second-talk-night/gallery"
          photos={photos}
        />
      )}

      {/* MORE COMING SOON */}
      <EventCallout
        title="More from the night."
        body="Individual talks from the 60-Second Talk Night are being pulled together. Check back here soon to see the ideas from the night in full."
      >
        <span className="st-btn st-o gap-2">
          <Timer className="h-4 w-4" strokeWidth={2} aria-hidden />
          Content coming soon
        </span>
      </EventCallout>
      {/* Live "recent events" band, shared with every other event page. */}
      <RecentEvents excludeSlug="60-second-talk-night" />
    </>
  );
}

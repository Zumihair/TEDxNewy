import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin, Users, Sparkles, HeartHandshake, Wrench } from "lucide-react";
import PageHero from "@/components/PageHero";
import PhotoFill from "@/components/PhotoFill";
import {
  EventVideo,
  EventIntro,
  EventSection,
  PhotoRow,
  GalleryTeaser,
  EventCallout,
} from "@/components/event";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { salonEventJsonLd } from "@/lib/seo";
import RecapVideo from "@/components/RecapVideo";
import QuestionTiles, { type QuestionItem } from "@/components/event/QuestionTiles";
import { getEventBySlug, getPhotosForEvent } from "@/lib/cms-content";
import RecentEvents from "@/components/RecentEvents";

export const metadata = {
  alternates: { canonical: "/youth-futures-lab" },
  title: "Youth Futures Lab 2026: Newcastle students · TEDxNewy",
  description:
    "Around 75 high school students shared ideas for a smarter, kinder Newcastle at NUspace on 7 August 2026. See how the Youth Futures Lab unfolded.",
};

const EVENT_JSON_LD = salonEventJsonLd({
  name: "Youth Futures Lab",
  path: "/youth-futures-lab",
  startDate: "2026-08-07T09:30:00+10:00",
  endDate: "2026-08-07T14:30:00+10:00",
  venue: "NUspace, University of Newcastle",
  image: "/images/youth-futures/yfl-card.webp",
  description: metadata.description,
});

const DETAILS: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}[] = [
  { Icon: Calendar, label: "Date", value: "Friday 7 August 2026" },
  { Icon: Clock, label: "Time", value: "9:30am to 2:30pm" },
  { Icon: MapPin, label: "Venue", value: "NUspace, University of Newcastle" },
  { Icon: Users, label: "Format", value: "Teams of 5 to 6 · ~75 students" },
];

/* Arrival, before the room filled up. Captions describe only what's in the
   frame; the timings come from the day's run card in
   ../Source-Data/youth-futures-lab-resources/. */
const SCENE: { src: string; alt: string; caption: string }[] = [
  {
    src: "/images/youth-futures/yfl-doors-open.webp",
    alt: "TEDxNewy signage in the NUspace foyer pointing the way to the Youth Futures Lab",
    caption: "Doors this way. NUspace City Campus, 9:30am.",
  },
  {
    src: "/images/youth-futures/yfl-room-sign.webp",
    alt: "A printed TEDxNewy Youth Futures Lab sign directing students to Room X-101",
    caption: "Room X-101, and around 75 students on their way in.",
  },
  {
    src: "/images/youth-futures/yfl-warmup-prompt.webp",
    alt: "A warm-up prompt card on a table asking students to name their favourite spot in Newy",
    caption: "A warm-up prompt waiting on every table: name your favourite spot in Newy.",
  },
];

/* Three moments across the day, in order. Grounded in the run card: solo
   thinking before table talk, roaming questions rather than answers, then two
   minutes per team with the order drawn on a wheel. */
const MOMENTS: {
  src: string;
  alt: string;
  label: string;
  body: string;
}[] = [
  {
    src: "/images/youth-futures/yfl-table-work.webp",
    alt: "Two students working an idea onto the butcher's paper covering their table",
    label: "Find the problem",
    body: "Butcher's paper on every table, and three minutes of thinking alone before anyone was allowed to talk. Teams were told to pick the thing that actually annoyed them.",
  },
  {
    src: "/images/youth-futures/yfl-guest-table.webp",
    alt: "A guest sitting at table height with a team of students, listening",
    label: "Open doors, not answers",
    body: "Crew and guests moved between the tables all day with questions instead of solutions. The one that rescued the most tables: what changes because your idea exists?",
  },
  {
    src: "/images/youth-futures/yfl-sharing.webp",
    alt: "A student reading his team's idea to the room while two teammates stand behind him",
    label: "Share it with the room",
    body: "A wheel drew the running order. Two minutes per team, in front of a room of people they had mostly just met, and a panel there to listen.",
  },
];

const FOCUS_AREAS: QuestionItem[] = [
  {
    icon: "route",
    title: "Getting around",
    question:
      "How can young people move around Newcastle more freely, safely, cheaply and independently?",
  },
  {
    icon: "sofa",
    title: "Places to hang out",
    question:
      "Where can young people spend time without needing to buy something, or being moved on?",
  },
  {
    icon: "wifi",
    title: "Digital life in the region",
    question:
      "How could technology make life here better without making it colder or more controlled?",
  },
  {
    icon: "shield",
    title: "Feeling safe, not watched",
    question:
      "How can a place help young people feel safe without making them feel controlled?",
  },
  {
    icon: "piggyBank",
    title: "The cost of being young",
    question:
      "What would Newcastle look like if being a teenager was less expensive?",
  },
  {
    icon: "graduationCap",
    title: "Learning beyond school",
    question:
      "Where else can young people learn, study, make, experiment and get support?",
  },
  {
    icon: "heartHandshake",
    title: "Mental health & quiet spaces",
    question: "Where can young people go when everything feels too much?",
  },
  {
    icon: "utensils",
    title: "Food & social life",
    question:
      "Where can young people eat, meet and spend time in ways that are affordable and welcoming?",
  },
  {
    icon: "palette",
    title: "Creative expression",
    question:
      "How can Newcastle become a better place for young people to make and share art, music, performance, games, writing, film, fashion or design?",
  },
  {
    icon: "rocket",
    title: "Future you: Newcastle at 25",
    question:
      "Would you want to stay in Newcastle as an adult? What would need to change?",
  },
];

export default async function YouthFuturesLabPage() {
  const event = await getEventBySlug("youth-futures-lab");
  const photos = event ? await getPhotosForEvent(event.id) : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EVENT_JSON_LD) }}
      />
      <BreadcrumbJsonLd name="Youth Futures Lab" path="/youth-futures-lab" />
      <PageHero
        titleTop="Youth Futures Lab."
        intro={
          <>
            For a day, around 75 high schoolers turned their attention to the
            region they&rsquo;re growing up in. Working in teams, they picked a
            problem that actually bothers them, worked it into an idea together,
            and stood up in front of a room to share it. Held at NUspace City
            Campus, University of Newcastle, our third Salon of the 2026 season.
            This is how the day went.
          </>
        }
      />

<EventVideo name="youth-futures-banner" />

      <EventIntro details={DETAILS} title="Smart + Kind Newcastle.">
        <p>
          No one told them the answers. Teams of five or six chose one part of
          life in the region they wanted to change, talked it through until one
          idea stood out, and built something they could share with a room of
          strangers.
        </p>
      </EventIntro>

      {/* ARRIVAL */}
      <EventSection title="9:30am · Doors open">
        <PhotoRow items={SCENE} />
      </EventSection>

      {/* SMART + KIND + REAL */}
      <EventSection
        title="Smart. Kind. Real."
        intro="We didn’t lecture anyone on what to build. Every team found their own problem and their own idea, and the room simply asked the same three questions of every single one."
      >
        <div className="grid gap-2 md:grid-cols-3">
          {[
            {
              Icon: Sparkles,
              label: "Make it smart",
              body: "Does it improve how the region actually works?",
              tone: "st-k",
            },
            {
              Icon: HeartHandshake,
              label: "Make it kind",
              body: "Does it improve how people feel, belong, access, connect or participate?",
              tone: "st-r",
            },
            {
              Icon: Wrench,
              label: "Make it real",
              body: "Is there something you could actually show a room, not just say to it?",
              tone: "st-g",
            },
          ].map(({ Icon, label, body, tone }) => (
            <div key={label} className={`st-t ${tone} p-6 md:p-8`}>
              <Icon className="h-7 w-7" strokeWidth={1.75} />
              <h3 className="mt-6 font-sans text-[28px]">{label}</h3>
              <p className="mt-3 text-[16px] leading-[1.6] md:text-[18px]">{body}</p>
            </div>
          ))}
        </div>
      </EventSection>

      {/* TEN QUESTIONS */}
      <EventSection>
        <QuestionTiles
          items={FOCUS_AREAS}
          heading="Ten questions, chosen by the room."
          description="Every table picked their own lane and ran with it."
        />
      </EventSection>

      {/* THREE MOMENTS: what a team actually did with the question it picked */}
      <EventSection
        title="From a blank table to a room full of ideas."
        intro="Five hours, one question per team, and a whole lot of butcher’s paper in between. Three moments that repeated at every table in the room."
      >
        <ul className="grid gap-2 md:grid-cols-3">
          {MOMENTS.map(({ src, alt, label, body }, i) => (
            <li key={label} className="st-t st-g">
              <div className="relative aspect-[4/3] w-full bg-[#f1f1f1]">
                <PhotoFill src={src} alt={alt} sizes="(min-width: 768px) 31vw, 100vw" hoverZoom={false} />
              </div>
              <div className="p-6 md:p-7">
                <span className="text-[16px] font-bold text-[#e62b1e]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-sans text-[24px] text-black">{label}</h3>
                <p className="mt-3 text-[16px] leading-[1.65] text-[#222]">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </EventSection>

      {/* FULL RECAP VIDEO */}
      <EventSection
        title="The full day, start to finish."
        intro="By early afternoon, every team stood up and shared their idea, two minutes each, with a panel that was there to listen, not to judge."
      >
        <RecapVideo
          src="/video/youth-futures-recap.mp4"
          poster="/video/youth-futures-recap-poster.jpg"
          caption="TEDxNewy Youth Futures Lab · Smart + Kind Newcastle · 7 August 2026 · NUspace, University of Newcastle"
        />
      </EventSection>

      {photos.length > 0 ? (
        <GalleryTeaser
          title="Photos from the day."
          intro="Every table, every poster, every idea, captured across the day. Browse and download the full set."
          href="/events/youth-futures-lab/gallery"
          photos={photos}
        />
      ) : (
        <EventSection
          title="The gallery’s still being put together."
          intro="Every table, every poster, every idea, was captured across the day. We’re sorting through it all now: check back soon for the full set."
        />
      )}

      {/* WHERE TO NEXT */}
      <EventCallout
        title="More Salons across the year."
        body="Subscribe and we’ll let you know the moment the next one is announced."
      >
        <Link href="/subscribe" className="st-btn st-r gap-2">
          Subscribe to find out when
          <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </Link>
        <Link href="/salons" className="st-btn st-o gap-2">
          See all Salons
          <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </EventCallout>
      {/* Live "recent events" band, shared with every other event page. */}
      <RecentEvents excludeSlug="youth-futures-lab" />
    </>
  );
}

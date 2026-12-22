import {
  StickyNote,
  MapPin,
  Blocks,
  Vote,
  Download,
  Calendar,
  Clock,
  Layers,
} from "lucide-react";
import PageHero from "@/components/PageHero";
import PhotoFill from "@/components/PhotoFill";
import {
  EventVideo,
  EventIntro,
  EventSection,
  PhotoBand,
  PhotoRow,
  GalleryTeaser,
  PartnerLogos,
  EventCallout,
  type EventPartner,
} from "@/components/event";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { salonEventJsonLd } from "@/lib/seo";
import RecapVideo from "@/components/RecapVideo";
import NodeNetwork from "@/components/NodeNetwork";
import { getEventBySlug, getPhotosForEvent } from "@/lib/cms-content";
import RecentEvents from "@/components/RecentEvents";

export const metadata = {
  alternates: { canonical: "/newcastle-2050-salon" },
  title: "Newcastle 2050: What If? TEDx Salon recap · TEDxNewy",
  description:
    "On 30 April 2026, 122 people met at the Q Building, Honeysuckle, to imagine Newcastle in 2050. See what the TEDxNewy Salon captured.",
};

const EVENT_JSON_LD = salonEventJsonLd({
  name: "Newcastle 2050: What If?",
  path: "/newcastle-2050-salon",
  startDate: "2026-04-30T18:00:00+10:00",
  venue: "Q Building, Honeysuckle",
  image: "/images/salon-whatif.jpg",
  description: metadata.description,
});

const DETAILS: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}[] = [
  { Icon: Calendar, label: "Date", value: "Thursday 30 April 2026" },
  { Icon: Clock, label: "Time", value: "Doors 6pm" },
  { Icon: MapPin, label: "Venue", value: "Q Building, Honeysuckle" },
  { Icon: Layers, label: "Format", value: "Three themed rooms" },
];

/* ------------------------------------------------------------------ *
 * DATA
 * Captured at TEDxNewy Salon 1, 30 April 2026. Post-it counts are the
 * deduplicated totals from the raw data compendium; signals are lightly
 * tidied from the recordings, maps and table notes.
 * ------------------------------------------------------------------ */

type Room = {
  key: "transport" | "health" | "night";
  label: string;
  question: string;
  total: number;
  photo: string;
  photoAlt: string;
  lead: string;
  signals: string[];
  themes: { name: string; count: number }[];
};

const ROOMS: Room[] = [
  {
    key: "transport",
    label: "Transport & Mobility",
    question: "How will we move through, in and out of Newcastle in 2050?",
    total: 117,
    photo: "/images/salon-2050/new-connections.webp",
    photoAlt:
      "Attendees making new connections in the Transport and Mobility room at the salon.",
    lead: "Newcastle is ready to be an e-bike, light-rail, walkable city. The appetite is here; the infrastructure is lagging behind it.",
    signals: [
      "E-bikes are treated as inevitable. The unfinished work is separated lanes, learner schemes and lighting on the bike paths.",
      "The tram is loved, and limited. The most repeated wish was free or late-night service: light rail running when people actually want it.",
      "High-speed rail to Sydney is the next big shift, paired with real concern about housing affordability if that growth is not actively planned.",
    ],
    themes: [
      { name: "Public transport", count: 40 },
      { name: "Cycling & e-bikes", count: 21 },
      { name: "Cars, parking & EVs", count: 19 },
      { name: "Air & inter-city", count: 18 },
      { name: "Pain points & systemic", count: 11 },
      { name: "Tourism & experience", count: 8 },
    ],
  },
  {
    key: "health",
    label: "Health & Wellbeing",
    question: "How will we live well in the city in 2050?",
    total: 92,
    photo: "/images/salon-2050/group-discussion.webp",
    photoAlt:
      "Salon attendees deep in discussion around a table in the Health and Wellbeing room.",
    lead: "The room named loneliness as the central health concern, and answered it with intergenerational mixing, third places, and food-and-fire rituals.",
    signals: [
      "Stop loneliness shows up word for word. Aged care beside child care, multi-generation activities, in Newy we say HI: all part of one answer.",
      "Third places before clinics. The notes asked for libraries, community gardens, informal amphitheatres and public gyms. Wellbeing is connecting with people.",
      "Newcastle's water is wellbeing infrastructure: ocean baths, the Bogey Hole, Glenrock at night, floating saunas in the harbour.",
      "By 2050, zero harassment of women and children. Posted three times, and underlined.",
    ],
    themes: [
      { name: "Active recreation", count: 23 },
      { name: "Green & nature", count: 20 },
      { name: "Loneliness & connection", count: 16 },
      { name: "Equity & inclusion", count: 14 },
      { name: "Aged care & intergenerational", count: 8 },
      { name: "Health system & policy", count: 8 },
      { name: "Buildings & housing", count: 3 },
    ],
  },
  {
    key: "night",
    label: "Night Culture & Economy",
    question: "How will we experience the city after dark in 2050?",
    total: 88,
    photo: "/images/salon-2050/sme-communicating.webp",
    photoAlt:
      "A subject-matter expert sharing ideas with a small group in the Night Culture and Economy room.",
    lead: "Newcastle after dark is a string of disconnected pockets. The room wanted them threaded together with light, transit and suburb-level life.",
    signals: [
      "Light is the connective tissue of the night: artistic lighting, lit bike paths, coloured footpaths to connect the city, lighting plus people to make a place feel safe.",
      "The 14 to 18 and the 30-plus crowds are underserved. Attendees proposed age-bracketed venues and family-friendly nights, with Adamstown Bowling Club named as the model.",
      "Activate what we have before building. The Wharf, Hunter St Mall, the old Post Office and Devonshire St are assets waiting for a hammer and a permission slip.",
    ],
    themes: [
      { name: "Programming & rituals", count: 17 },
      { name: "Live music & arts", count: 14 },
      { name: "Outdoor & waterfront", count: 13 },
      { name: "Activation & built form", count: 11 },
      { name: "Lighting & safety", count: 10 },
      { name: "Voices & vision", count: 7 },
      { name: "Suburbs & decentralised", count: 6 },
      { name: "Drinking culture", count: 6 },
      { name: "Age-bracket venues", count: 4 },
    ],
  },
];

const STATS: { num: string; label: string }[] = [
  { num: "122", label: "people across the night" },
  { num: "297", label: "post-it notes written" },
  { num: "7", label: "audio recordings captured" },
  { num: "~104", label: "minutes of conversation" },
  { num: "~15k", label: "words transcribed" },
];

const ACTIVITIES: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  body: string;
  photo: string;
  alt: string;
}[] = [
  {
    Icon: StickyNote,
    title: "Answered the big question on post-its",
    body: "Every room opened with a single question. Attendees wrote back, one idea per note, until hundreds of them covered the boards.",
    photo: "/images/salon-2050/activity-postits.webp",
    alt: "A prompt board surrounded by yellow, orange and blue post-it notes on the wall.",
  },
  {
    Icon: MapPin,
    title: "Marked a map of the city with dots",
    body: "Each room had its own printed street map. Attendees placed colour-coded dots and written annotations to show where change should land, and why.",
    photo: "/images/salon-2050/activity-map-dots.webp",
    alt: "A hand placing a coloured pin on a large printed map of Newcastle.",
  },
  {
    Icon: Blocks,
    title: "Moved models across the map",
    body: "Physical models were moved around the maps to show how people live, gather and travel, with each map photographed and the conversation around it recorded.",
    photo: "/images/salon-2050/activity-figurines.webp",
    alt: "Small coloured blocks and figures arranged on a TEDxNewy Salon table map while people sketch.",
  },
  {
    Icon: Vote,
    title: "Voted with tokens on the priorities",
    body: "Red, white and black tokens went into labelled jars, turning a room full of opinions into a clear, honest read on what mattered most.",
    photo: "/images/salon-2050/activity-voting-token.webp",
    alt: "Piles of red, white and black voting tokens beside labelled glass jars.",
  },
];

const MOMENTS: { src: string; alt: string }[] = [
  {
    src: "/images/salon-2050/happy-attendee.webp",
    alt: "A smiling attendee at the Newcastle 2050 salon.",
  },
  {
    src: "/images/salon-2050/partner-university.webp",
    alt: "University of Newcastle team at the Newcastle 2050 salon.",
  },
  {
    src: "/images/salon-2050/partner-frekl.webp",
    alt: "The Frekl team at the Newcastle 2050 salon.",
  },
];

// Caption for the wide photo-essay band. Overlaid on the image at sm+, shown
// below it on mobile (where the shorter image can't hold the full text).
const PHOTO_BAND_CAPTION =
  "A room of Novocastrians unpacking the next twenty-five years, guided by subject-matter experts and communication specialists from the University of Newcastle.";

const TENSIONS: { a: string; b: string; note: string }[] = [
  {
    a: "Car convenience",
    b: "Walking & cycling",
    note: "Most people drove to the venue. Most notes wanted the opposite future.",
  },
  {
    a: "Build new",
    b: "Activate existing",
    note: "We don't need to spend much. What we have, we just haven't activated yet.",
  },
  {
    a: "CBD focus",
    b: "Suburb life",
    note: "A village square in each neighbourhood. A western hub. Hubs in suburbs.",
  },
  {
    a: "Drinking culture",
    b: "Non-drinking culture",
    note: "Both wanted, neither replacing the other. Cafes, swims, good bands, not alcohol.",
  },
  {
    a: "E-bike freedom",
    b: "Pedestrian safety",
    note: "The room liked them, and also wanted them off Honeysuckle and off the Fernleigh footpath.",
  },
  {
    a: "Vibrancy at night",
    b: "Residential quiet",
    note: "The 65-plus apartment buyer and the 18 to 25 nightlife crowd share the same block.",
  },
  {
    a: "Growth: HSR, density",
    b: "Affordability",
    note: "If high-speed rail is not actively planned, it will decrease housing affordability.",
  },
  {
    a: "18 to 25 well served",
    b: "Every other age",
    note: "The night-time service curve is U-shaped, and the room noticed.",
  },
];

/** Partners who specifically backed this salon, with links to each site. */
const PARTNERS: EventPartner[] = [
  {
    name: "University of Newcastle",
    label: "Presenting Partner",
    url: "https://www.newcastle.edu.au",
    logo: "/images/partners/university-of-newcastle.png",
    logoClass: "w-[220px]",
  },
  {
    name: "Henderson",
    label: "Platinum Partner",
    url: "https://henderson.com.au/",
    logo: "/images/partners/henderson.png",
    logoClass: "w-[240px]",
  },
  {
    name: "Frekl",
    label: "Event Partner",
    url: "https://frekl.com.au/",
    logo: "/images/partners/frekl.png",
    logoClass: "w-[190px]",
  },
  {
    name: "Newy Digital",
    label: "Media Partner",
    url: "https://www.newydigital.com/",
    logo: "/images/partners/newy-digital.png",
    logoClass: "w-[230px]",
  },
];

/* Widest single theme bar, used to scale every bar to a common baseline. */
const MAX_THEME = Math.max(
  ...ROOMS.flatMap((r) => r.themes.map((t) => t.count)),
);

/* ------------------------------------------------------------------ *
 * PAGE
 * ------------------------------------------------------------------ */

export default async function Newcastle2050SalonPage() {
  const event = await getEventBySlug("newcastle-2050-salon");
  const photos = event ? await getPhotosForEvent(event.id) : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EVENT_JSON_LD) }}
      />
      <BreadcrumbJsonLd
        name="Newcastle 2050: What If?"
        path="/newcastle-2050-salon"
      />

      <PageHero
          titleTop="Newcastle 2050: What If?"
          intro={
            <>
              TEDxNewy&rsquo;s 2026 season opener, held on Thursday 30 April at
              the Q Building, Honeysuckle. Three themed rooms, bold questions and
              an evening spent imagining what Newcastle becomes by 2050. This is
              what the night captured.
            </>
          }
      />

      <EventVideo name="salon-banner" />

      <EventIntro details={DETAILS} title="Three rooms. One question.">
              <p>
                An evening of bold questions, creative thinking and new
                perspectives, across three themed rooms imagining how Newcastle
                moves, lives and gathers in 2050. Live discussion, interactive
                screens and hands-on activities, with one provocation in common:{" "}
                <em>what if</em>?
              </p>
              <p>
                Attendees didn&rsquo;t just watch. They wrote, mapped, modelled
                and voted, and by the end of the night the walls and maps were a
                live portrait of the city Novocastrians want. Everything below is
                drawn straight from that record.
              </p>
      </EventIntro>

      {/* WHAT HAPPENED ON THE NIGHT */}
      <EventSection
        title="Four ways the room shaped the night."
        intro="Each of the three rooms worked around its own map of the city. Together these activities turned a night of conversation into something that could be counted, mapped and kept."
      >
            <div className="grid gap-2 sm:grid-cols-2">
              {ACTIVITIES.map(({ Icon, title, body, photo, alt }) => (
                <article
                  key={title}
                  className="st-t st-g"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f1f1f1]">
                    <PhotoFill
                      src={photo}
                      alt={alt}
                      sizes="(min-width: 640px) 50vw, 100vw"
                    />
                  </div>
                  <div className="p-6 md:p-7">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] bg-white text-[#e62b1e]">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <h3 className="mt-4 font-sans text-[24px] font-medium leading-[1.25] tracking-[-0.01em] text-[#000000]">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[16px] leading-[1.6] text-[#222]">
                      {body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
      </EventSection>

      {/* PHOTO ESSAY: wide band and three moments */}
      <EventSection>
        <div className="grid gap-2">
          <PhotoBand
            src="/images/salon-2050/community-event.webp"
            alt="A full room of Novocastrians gathered for the Newcastle 2050 salon."
            caption={PHOTO_BAND_CAPTION}
          />
          <PhotoRow items={MOMENTS} />
        </div>
      </EventSection>

      {/* THE THREE ROOMS */}
      <EventSection
        title="The three rooms."
        intro="Each room explored one question about Newcastle in 2050. The findings below come straight from the notes, maps and conversations captured in each."
      >
        <div className="grid gap-2">
          {ROOMS.map((room, i) => (
            <section
              key={room.key}
              className="grid gap-2 md:grid-cols-12"
            >
              {/* Photo */}
              <div
                className={`md:col-span-5 ${i % 2 === 1 ? "md:order-2" : ""}`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[#f1f1f1] md:aspect-auto md:h-full md:min-h-[480px]">
                  <PhotoFill
                    src={room.photo}
                    alt={room.photoAlt}
                    sizes="(min-width: 768px) 40vw, 100vw"
                  />
                </div>
              </div>

              {/* Copy */}
              <div className="st-t st-g p-6 md:col-span-7 md:p-10">
                <div className="flex items-center gap-3">
                  <div
                    className="text-[16px] font-bold text-[#e62b1e]"
                  >
                    {room.label}
                  </div>
                </div>
                <p className="mt-4 text-[16px] leading-[1.5] text-[#555]">
                  {room.question}
                </p>
                <p
                  className="mt-4 font-sans tracking-[-0.015em] text-[#000000] balance"
                  style={{
                    fontSize: "clamp(1.4rem, 2.4vw, 1.85rem)",
                    lineHeight: 1.25,
                    fontWeight: 500,
                  }}
                >
                  {room.lead}
                </p>

                <ul className="mt-6 space-y-3.5">
                  {room.signals.map((s, si) => (
                    <li key={si} className="grid grid-cols-[16px_1fr] gap-3">
                      <span className="mt-[9px] h-1.5 w-1.5 bg-[#e62b1e]" />
                      <span className="text-[16px] leading-[1.6] text-[#222]">
                        {s}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap items-center gap-2">
                  <span className="rounded-[6px] bg-black px-3 py-1.5 text-[14px] font-semibold text-white">
                    {room.total} notes
                  </span>
                  {room.themes.slice(0, 3).map((t) => (
                    <span
                      key={t.name}
                      className="rounded-[6px] bg-white px-3 py-1.5 text-[14px] text-[#222]"
                    >
                      {t.name} · {t.count}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      </EventSection>

        {/* THE NIGHT IN NUMBERS */}
        <section className="relative overflow-hidden bg-black text-white">
          <NodeNetwork
            variant="light"
            className="pointer-events-none absolute inset-0 opacity-[0.07] md:opacity-[0.11]"
          />
          <div className="relative z-10 st-wrap py-14 md:py-20">
            <h2 className="ev-h2 text-white">
              The night in numbers.
            </h2>
            <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {STATS.map((s) => (
                <div key={s.label}>
                  <div
                    className="font-sans text-[clamp(2.4rem,5vw,3.4rem)] font-medium leading-none tracking-[-0.03em] text-white"
                    style={{ fontVariationSettings: '"opsz" 144' }}
                  >
                    {s.num}
                  </div>
                  <div className="mt-3 text-[13.5px] leading-[1.45] text-[rgba(255,255,255,0.62)]">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-14 text-[14.5px] leading-[1.7] text-[rgba(255,255,255,0.55)]">
              Across the three rooms, attendees left their mark on a map of the
              city through colour-coded dots, written annotations, and physical
              models moved across the map and captured on camera. Room
              conversations were recorded and transcribed, and every post-it note
              was read from photographs and deduplicated to a single entry. Health
              and Wellbeing was captured entirely on paper.
            </p>
          </div>
        </section>

        {/* THE DATA: POST-IT BREAKDOWN */}
      <section className="st-wrap ev-sec">
        <h2 className="ev-h2">Every post-it note, sorted by theme.</h2>
        <p className="ev-lede">
          The 297 written notes from all three rooms, grouped by what they were
          about. They are one of several data streams from the night, sitting
          alongside the maps, dots, models and recordings.
        </p>
        <div className="ev-body">
            <div className="grid gap-2 md:grid-cols-3">
              {ROOMS.map((room) => (
                <div key={room.key} className="st-t st-g p-6 md:p-8">
                  <div
                    className="flex items-baseline justify-between border-b-2 border-black pb-3"
                  >
                    <h3
                      className="font-sans text-[20px] text-black"
                    >
                      {room.label}
                    </h3>
                    <span className="font-sans text-[20px] font-bold text-black">
                      {room.total}
                    </span>
                  </div>
                  <ul className="mt-5 space-y-4">
                    {room.themes.map((t) => (
                      <li key={t.name}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-[16px] leading-[1.3] text-[#222]">
                            {t.name}
                          </span>
                          <span className="font-ui text-[14px] font-semibold text-[#555]">
                            {t.count}
                          </span>
                        </div>
                        <div className="mt-1.5 h-[6px] w-full overflow-hidden bg-white">
                          <div
                            className="h-full bg-[#e62b1e]"
                            style={{
                              width: `${(t.count / MAX_THEME) * 100}%`,
                            }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
        </div>
      </section>

      {/* THE BIGGEST THREAD */}
      <EventSection>
        <div className="st-t st-k p-6 md:p-12">
            <h3 className="ev-h2 font-sans text-white" style={{ fontSize: "clamp(2.25rem, 4.4vw, 3.5rem)" }}>
              One word showed up in every room:{" "}
              <span className="text-[#e62b1e]">connect</span>.
            </h3>
            <p className="mt-6 text-[16px] leading-[1.65] text-[#d6d6d6] md:text-[18px]">
              Connect the precincts, Darby to Beaumont to Honeysuckle to Wickham.
              Connect the ages, aged care beside child care, with the 14 to 18
              and the 65-plus crowds both named as underserved. Connect the
              suburbs to the centre, through park and ride, suburb hubs and
              village squares. Connect the senses, with light, lighting trails,
              walkable paths and coloured footpaths. The strongest civic ask in
              the room was not for new buildings. It was for the threads between
              what we already have.
            </p>
        </div>
      </EventSection>

      {/* TENSIONS */}
      <EventSection
        title="The tensions the room held at once."
        intro="These are not contradictions to resolve. They are the design tensions any 2050 plan has to negotiate, and the salon held them all in a single evening."
      >
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {TENSIONS.map((t) => (
              <div
                key={`${t.a}-${t.b}`}
                className="st-t st-g p-6"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[18px] font-bold leading-tight">
                  <span className="text-[#e62b1e]">{t.a}</span>
                  <span className="rounded-[6px] bg-white px-2 py-0.5 text-[14px] font-semibold text-[#555]">
                    vs
                  </span>
                  <span className="text-black">{t.b}</span>
                </div>
                <p className="mt-3 text-[16px] leading-[1.55] text-[#222]">
                  {t.note}
                </p>
              </div>
            ))}
          </div>
      </EventSection>

      {/* PARTNERS */}
      <EventSection
        title="The partners who made the night possible."
        intro="TEDxNewy is volunteer-run and not-for-profit. This salon was made possible by four partners from across the Hunter."
      >
        <PartnerLogos partners={PARTNERS} />
      </EventSection>

      {/* RECAP VIDEO: click to play, larger file deferred */}
      <EventSection title="A few minutes from the room.">
        <RecapVideo
          src="/video/salon-recap.mp4"
          poster="/video/salon-recap-poster.jpg"
          caption="TEDxNewy Salon · Newcastle 2050: What If? · 30 April 2026 · Q Building, Honeysuckle"
        />
      </EventSection>

      {photos.length > 0 && (
        <GalleryTeaser
          title="Photos from the night."
          intro="Every room, every map, every conversation, captured across the evening. Browse and download the full set."
          href="/events/newcastle-2050-salon/gallery"
          photos={photos}
        />
      )}

      {/* WHITE PAPER REPORT: download */}
      <EventCallout
        title="The full report."
        body="Everything from the night, written up into a white paper: the findings, the tensions and the next steps, with every post-it and the full transcripts reproduced in the appendices. Produced in partnership with the University of Newcastle."
      >
        <a
          href="/newcastle-2050-what-if-white-paper.pdf"
          download="TEDxNewy Newcastle 2050 White Paper.pdf"
          className="st-btn st-r gap-2"
        >
          <Download className="h-4 w-4" strokeWidth={2.25} />
          Download the white paper (PDF)
        </a>
      </EventCallout>
      {/* Live "recent events" band, shared with every other event page. */}
      <RecentEvents excludeSlug="newcastle-2050-salon" />
    </>
  );
}

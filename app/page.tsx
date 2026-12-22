import Link from "next/link";
import type { Metadata } from "next";
import HomeHero from "@/components/HomeHero";
import PhotoFill from "@/components/PhotoFill";
import PhotoPending from "@/components/PhotoPending";
import HomeSignup from "@/components/home/HomeSignup";
import GoArrow from "@/components/home/GoArrow";
import { PARTICIPATE_PHOTOS } from "@/lib/participate-photos";
import { motifFor } from "@/lib/programme-motif";
import {
  eventHref,
  getEvents,
  getPhotosForEvent,
  getSpeakers,
  getTalks,
  type CmsEvent,
} from "@/lib/cms-content";
import { SIGNAL_LIVE, SIGNAL_PAST, SIGNAL_SOLD_OUT } from "@/lib/feature-flags";

/**
 * The homepage <title>, i.e. the blue headline Google shows for a search on
 * "TEDxNewy". Derived from the Signal flags rather than edited by hand, so
 * each stage of a ticket campaign (coming soon, on sale, sold out, past) is
 * still a one-line flag flip in lib/feature-flags.ts. Google re-crawls on its
 * own schedule, so expect a new headline to take days to appear in results.
 */
const HOME_TITLE = SIGNAL_PAST
  ? "TEDxNewy · Ideas change everything. Newcastle's independent TEDx"
  : SIGNAL_SOLD_OUT
  ? "TEDxNewy · Signal has sold out! Join the waitlist"
  : SIGNAL_LIVE
    ? "TEDxNewy · Tickets on sale NOW! Newcastle Conservatorium of Music"
    : "TEDxNewy · Tickets coming soon to Newcastle!";

export const metadata: Metadata = {
  title: HOME_TITLE,
  description:
    "An independently licensed TED event in Newcastle, Australia, on Awabakal and Worimi Country. Relive our 2026 season and be first to hear about 2027.",
  alternates: { canonical: "/" },
};

// Render per request (not statically prerendered). Two reasons: admin edits to
// the home content land live without redeploys, and the shared header Nav can
// read usePathname() at request time. During static prerendering usePathname()
// resolves to null, so the "is this the dark home hero?" check (pathname ===
// "/") baked false and the header rendered its ink logo/burger over the dark
// hero. Rendering dynamically makes that check reliable.
export const dynamic = "force-dynamic";

/** The season this page looks back on. Bump it when the next one wraps. */
const SEASON_YEAR = 2026;

/**
 * Hand-kept, honest totals for the stat band (2026-10-27). Live numbers are
 * computed below where we have them; these two are not in any one table:
 *
 * - 3M+ talk views: Magdalena Hoeller's talk alone has about 1.6M plays on
 *   TED.com and 1.2M+ on TED's YouTube channel, plus our own channel. The
 *   live YouTube sum in lib/talk-views.ts only sees our channel, so it
 *   understates this; don't swap it back in.
 * - 500+ in the room: Newcastle 2050 (122, its recap page), Talk Night (54
 *   registrations), Youth Futures Lab (about 75 students) and Signal (287
 *   valid tickets, before comps, speakers and crew) come to about 538.
 */
const TALK_VIEWS = { value: "3M", suffix: "+" };
const PEOPLE_IN_THE_ROOM = { value: "500", suffix: "+" };

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
/** House style: one to nine in words, 10 and up as figures. */
const countWord = (n: number) => WORDS[n] ?? String(n);

/** Matches the talk featured below in the CMS, whatever its id became. */
const FEATURED_TALK = /harder in a second language/i;

/** Square-crop positions that keep each face in frame. */
const FACE_POSITION: Record<string, string> = {
  "magdalena-hoeller": "50% 15%",
  "harry-garside": "50% 20%",
  "chloe-mcgovern": "50% 20%",
  "frank-greeff": "50% 40%",
  "brittney-saunders": "50% 20%",
};

/** The talks shown under the featured one, in this order. */
const SHOWCASE = ["harry-garside", "chloe-mcgovern", "frank-greeff", "brittney-saunders"];

/** Colour rotation for the season tiles. */
const TILE = ["st-g", "st-r", "st-k"];

const tileMeta = (e: CmsEvent) => [e.shortDate ?? e.dateLabel, e.venue].filter(Boolean).join(" · ");

/** The newest flagship leads with its group shot; everything else uses the CMS photo. */
function EventPhoto({ e, sizes }: { e: CmsEvent; sizes: string }) {
  const signal = e.slug.startsWith("signal");
  const src = signal ? "/images/home/signal-group.webp" : e.heroImageUrl;
  return (
    <div className="st-t st-ph">
      {src ? (
        <PhotoFill src={src} alt={e.title} sizes={sizes} objectPosition={signal ? "50% 8%" : "50% 30%"} />
      ) : (
        <PhotoPending title={e.title} motif={motifFor(e)} />
      )}
    </div>
  );
}

function PlayBadge({ large }: { large?: boolean }) {
  return (
    <span
      aria-hidden
      className={`absolute bottom-3 right-3 flex items-center justify-center rounded-full bg-[#e62b1e] ${large ? "h-20 w-20" : "h-11 w-11"}`}
    >
      <svg width={large ? 28 : 18} height={large ? 28 : 18} viewBox="0 0 24 24" fill="#ffffff">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

export default async function HomePage() {
  const [pastEvents, talks, speakers] = await Promise.all([
    getEvents({ status: "past" }),
    getTalks(),
    getSpeakers(),
  ]);

  // Every past event from this year, oldest first so it reads as the year went.
  const season = pastEvents
    .filter((e) => e.startsAt && new Date(e.startsAt).getUTCFullYear() === SEASON_YEAR)
    .sort((a, b) => Date.parse(a.startsAt!) - Date.parse(b.startsAt!));
  const lead = [...season].reverse().find((e) => e.kind === "flagship") ?? season[season.length - 1];
  const rest = season.filter((e) => e !== lead);
  const basis = rest.length === 2 || rest.length === 4 ? "basis-[40%]" : "basis-[30%]";

  const galleries = (
    await Promise.all(
      pastEvents.map(async (e) => ({ event: e, photos: await getPhotosForEvent(e.id) })),
    )
  )
    .filter((g) => g.photos.length > 0)
    .slice(0, 4);

  const portrait = (slug?: string) =>
    slug ? speakers.find((s) => s.slug === slug)?.image ?? `/images/speakers/${slug}.webp` : null;
  const talkHref = (t: (typeof talks)[number]) => `/talks?talk=${t.speakerSlug ?? t.id}`;

  const featured = talks.find((t) => FEATURED_TALK.test(t.title));
  const featuredHref = featured ? talkHref(featured) : "/talks";
  const featuredImage = portrait(featured?.speakerSlug ?? "magdalena-hoeller")!;
  // The showcased speakers first; if one is missing, the next talk with a portrait fills the gap.
  const withPortrait = talks.filter(
    (t) => t !== featured && speakers.some((s) => s.slug === t.speakerSlug && s.image),
  );
  const picked = SHOWCASE.flatMap((slug) => withPortrait.find((t) => t.speakerSlug === slug) ?? []);
  const moreTalks = [...picked, ...withPortrait.filter((t) => !picked.includes(t))].slice(0, 4);

  // Hand-picked photos whose crops keep every face in frame.
  const signalGallery = galleries.find((g) => g.event.slug.startsWith("signal"));
  const signalHref = signalGallery ? `/events/${signalGallery.event.slug}/gallery` : "/events";
  const salonGallery = galleries.find((g) => g.event.slug.includes("2050"));
  const salonHref = salonGallery ? `/events/${salonGallery.event.slug}/gallery` : "/events";
  const rooms = [
    {
      src: "https://ob67nrhuhoyfvgao.public.blob.vercel-storage.com/event-photos/signal-2026/signal-2026_013.webp",
      alt: "The red circle and the TEDxNewy letters on the Signal stage.",
      position: "55% 60%",
      grid: { gridColumn: "1/7", gridRow: "1/3" },
    },
    {
      src: "https://ob67nrhuhoyfvgao.public.blob.vercel-storage.com/event-photos/signal-2026/signal-2026_165.webp",
      alt: "Guests greeting each other at Signal.",
      position: "50% 30%",
      grid: { gridColumn: "7/10", gridRow: "2" },
    },
    {
      src: "/images/salon-2050/new-connections.webp",
      alt: "Guests talking at Newcastle 2050: What If?",
      position: "50% 30%",
      grid: { gridColumn: "10/13", gridRow: "1" },
    },
  ];

  return (
    <>
      <HomeHero views={`${TALK_VIEWS.value}${TALK_VIEWS.suffix}`} />

      {/* THE SEASON */}
      <section id="season" className="st-wrap st-sec scroll-mt-24">
        <div className="st-headline">
          <h2 className="st-big">Experience {SEASON_YEAR}.</h2>
          <p>{countWord(season.length)} events, one season. Relive each one through its recap and photos.</p>
          <Link href="/events" className="st-btn st-k">
            All events
          </Link>
        </div>

        {lead && (
          <Link href={eventHref(lead)} className="st-lead group">
            <EventPhoto e={lead} sizes="(max-width: 700px) 100vw, 66vw" />
            <div className="st-t st-k st-info">
              <div className="st-d">{tileMeta(lead)}</div>
              <h3 className="text-white">{lead.title}</h3>
              {lead.tagline && <p>{lead.tagline}</p>}
              <div className="st-go">
                Recap and photos
                <GoArrow />
              </div>
            </div>
          </Link>
        )}

        {rest.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2 max-[700px]:mt-1.5 max-[700px]:gap-1.5">
            {rest.map((e, i) => (
              <Link
                key={e.id}
                href={eventHref(e)}
                className={`st-pair group min-w-0 grow ${basis} max-[700px]:basis-full ${i % 2 ? "st-flip" : ""}`}
              >
                <EventPhoto e={e} sizes="(max-width: 700px) 50vw, 33vw" />
                <div className={`st-t st-info ${TILE[i % 3]}`}>
                  <div className="st-d">{tileMeta(e)}</div>
                  <h3 className={i % 3 ? "text-white" : ""}>{e.title}</h3>
                  {e.tagline && <p className="line-clamp-3">{e.tagline}</p>}
                  <div className="st-go">
                    Recap and photos
                    <GoArrow />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="st-t st-r st-soon !h-auto min-h-[220px] flex-wrap gap-6 py-8">
          <img
            src="/brand/lockups/TEDxNewy-X-white.svg"
            alt=""
            aria-hidden
            className="st-ghost"
            style={{ width: 340, right: 210, top: -60, opacity: 0.15 }}
          />
          <div className="st-z">
            <h3 className="text-white">2027 is taking shape.</h3>
            <p>More salons, more community events, and our biggest day yet.</p>
          </div>
          <div className="st-z w-full md:w-auto">
            <HomeSignup inputId="season-email" className="flex flex-col gap-2 sm:flex-row" />
            <div className="st-fine">Unsubscribe anytime.</div>
          </div>
        </div>
      </section>

      {/* TALKS */}
      <section className="st-theatre">
        <div className="st-wrap st-sec">
          <div className="st-feature">
            <Link href={featuredHref} className="st-t st-ph block" aria-label="Watch Why love is harder in a second language">
              <PhotoFill
                src={featuredImage}
                alt="Magdalena Hoeller"
                sizes="(max-width: 700px) 100vw, 620px"
                objectPosition="50% 15%"
                hoverZoom={false}
              />
              <PlayBadge large />
            </Link>
            <div>
              <h2 className="text-white">The talk the world keeps watching.</h2>
              <div className="st-quote">Why love is harder in a second language</div>
              <div className="st-who">Magdalena Hoeller</div>
              <p className="st-copy">
                First given on our stage, this talk has since been featured on the TED Talks Daily
                podcast.
              </p>
              <div className="st-plays">
                <b>1.5M+</b>
                <span>plays on TED.com</span>
              </div>
              <div className="st-btns">
                <Link href={featuredHref} className="st-btn st-r">
                  Watch the talk
                </Link>
                <Link href="/talks" className="st-btn st-o">
                  Browse our talks
                </Link>
              </div>
            </div>
          </div>
          {moreTalks.length > 0 && (
            <div className="st-row">
              {moreTalks.map((t) => (
                <Link key={t.id} href={talkHref(t)} className="st-card block">
                  <div className="st-t st-ph">
                    <PhotoFill
                      src={portrait(t.speakerSlug)!}
                      alt={t.speaker}
                      sizes="(max-width: 700px) 50vw, 25vw"
                      objectPosition={FACE_POSITION[t.speakerSlug ?? ""] ?? "50% 20%"}
                      hoverZoom={false}
                    />
                    <PlayBadge />
                  </div>
                  <h3 className="text-white">{t.title}</h3>
                  <span>{t.speaker}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* GALLERY */}
      {galleries.length > 0 && (
        <section className="st-wrap st-sec">
          <div className="st-headline">
            <h2 className="st-big">The rooms we filled.</h2>
            <Link href={`/events/${galleries[0].event.slug}/gallery`} className="st-btn st-o">
              See the galleries
            </Link>
          </div>
          <div className="st-rooms">
            <Link href={signalHref} className="st-t st-ph st-full" style={rooms[0].grid}>
              <PhotoFill src={rooms[0].src} alt={rooms[0].alt} sizes="(max-width: 700px) 100vw, 50vw" objectPosition={rooms[0].position} />
            </Link>
            <div className="st-t st-num st-k" style={{ gridColumn: "7/10", gridRow: "1" }}>
              <b>
                {PEOPLE_IN_THE_ROOM.value}
                {PEOPLE_IN_THE_ROOM.suffix}
              </b>
              <span>people across our {SEASON_YEAR} events</span>
            </div>
            <div className="st-t st-num st-r" style={{ gridColumn: "10/13", gridRow: "2" }}>
              <b>{season.length}</b>
              <span>events in {SEASON_YEAR}</span>
            </div>
            {rooms.slice(1).map((r) => (
              <Link key={r.src} href={r.src.includes("2050") ? salonHref : signalHref} className="st-t st-ph" style={r.grid}>
                <PhotoFill src={r.src} alt={r.alt} sizes="(max-width: 700px) 100vw, 25vw" objectPosition={r.position} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* TAKE PART */}
      <section className="st-wrap pb-20 max-[700px]:pb-10">
        <div className="st-head">
          <div>
            <h2 className="st-big">Make 2027 with us.</h2>
            <p>TEDxNewy is built by Novocastrians, for Novocastrians.</p>
          </div>
        </div>
        <div className="st-join">
          <div className="st-t st-ph">
            <PhotoFill
              src={PARTICIPATE_PHOTOS.volunteer.src}
              alt={PARTICIPATE_PHOTOS.volunteer.alt}
              sizes="(max-width: 700px) 100vw, 58vw"
              objectPosition="50% 55%"
              hoverZoom={false}
            />
          </div>
          <div className="st-ways">
            {[
              { href: "/volunteer", tone: "st-r", title: "Volunteer", body: "Join the crew in red. No experience needed, just curiosity and a bit of reliability.", cta: "Join the crew" },
              { href: "/partner", tone: "st-k", title: "Partner with us", body: "Back the speakers, the stage and the next generation of Newcastle storytellers.", cta: "Partner with us" },
              { href: "/speak", tone: "st-g", title: "Nominate a speaker", body: "Know someone with an idea worth spreading? We'd love to hear about them.", cta: "Nominate" },
            ].map((w) => (
              <Link key={w.href} href={w.href} className={`st-t st-way ${w.tone}`}>
                <h3 className={w.tone === "st-g" ? "" : "text-white"}>{w.title}</h3>
                <p>{w.body}</p>
                <div className="st-go">
                  {w.cta}
                  <GoArrow />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT IS TEDx? */}
      <div className="st-wrap">
        <div className="st-what">
          <h2>What is a TEDx event?</h2>
          <div>
            <p>
              In the spirit of <strong>ideas worth spreading</strong>, TEDx is a programme of local,
              self-organised events that bring people together to share a TED-like experience.
              TEDxNewy is organised in Newcastle by a team of local volunteers, under licence from
              TED.
            </p>
            <div className="st-btns">
              <Link href="/mission" className="st-btn st-k">
                More about TEDxNewy
              </Link>
              <a
                href="https://www.ted.com/about/programs-initiatives/tedx-program"
                target="_blank"
                rel="noreferrer"
                className="st-btn st-o"
              >
                About the TEDx programme
              </a>
            </div>
          </div>
          <div className="st-num">
            <b>100%</b>
            <br />
            <span>volunteer-run. Every dollar back into our events.</span>
          </div>
        </div>
      </div>
    </>
  );
}

import Link from "next/link";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import PageHero from "@/components/PageHero";
import StatBand from "@/components/StatBand";
import GetInvolved from "@/components/GetInvolved";
import GoArrow from "@/components/home/GoArrow";
import { ORG } from "@/lib/data";
import { getEvents, getTalks, getTeamMembers } from "@/lib/cms-content";

export const metadata = {
  alternates: { canonical: "/mission" },
  title: "Mission · TEDxNewy",
  description:
    "TEDxNewy is an independently licensed TED event in Newcastle, Australia, formerly TEDxCooksHill, on Awabakal and Worimi Country. Ideas worth spreading, from Newcastle.",
};

// Re-fetch from Supabase every 60s so the timeline and counts stay current.
export const revalidate = 60;

const BLOB = "https://ob67nrhuhoyfvgao.public.blob.vercel-storage.com/event-photos";
const MANIFESTO_PHOTO = `${BLOB}/reframe-2025/reframe-2025_100.webp`;

const KIND_LABEL: Record<string, string> = {
  flagship: "Main stage",
  salon: "Salon event",
  special: "Salon event",
};

export default async function AboutPage() {
  const [events, talks, team] = await Promise.all([
    getEvents(),
    getTalks(),
    getTeamMembers(),
  ]);

  // Timeline: everything with a date, oldest first, so the story reads as a
  // story. Upcoming events sit at the end as where it goes next.
  const now = Date.now();
  const timeline = events
    .filter((e) => e.startsAt)
    .sort((a, b) => Date.parse(a.startsAt as string) - Date.parse(b.startsAt as string));
  const staged = timeline.filter((e) => Date.parse(e.startsAt as string) < now).length;

  return (
    <>
      <BreadcrumbJsonLd name="About" path="/mission" />

      <PageHero
        titleTop="Ideas worth spreading,"
        titleBottom="from Newcastle."
        image={MANIFESTO_PHOTO}
        imageAlt="The audience at Reframe, TEDxNewy's 2025 main stage event"
        imagePosition="center 30%"
        intro={
          <>
            TEDxNewy is an independently licensed TED event in Newcastle,
            Australia, on Awabakal and Worimi Country. We believe in the
            power of ideas, and in giving a platform to those worth sharing.
            In a world where anyone can share an opinion, we care about
            curating credible, reliable, local voices, and sharing with the
            world the innovation and thinking happening right here in Newy.
          </>
        }
      />

      <StatBand
        items={[
          { value: String(staged), label: "Events staged", sub: "Since 2024", href: "/events" },
          { value: String(talks.length), label: "Talks online", href: "/talks" },
          { value: String(team.length), label: "Volunteers", href: "/team" },
          { value: "100", suffix: "%", label: "Not-for-profit" },
        ]}
      />

      {/* MANIFESTO: one sentence on a solid red tile. */}
      <section className="st-wrap">
        <div className="st-t st-r px-6 py-10 md:px-10 md:py-14">
          <p
            className="max-w-[28ch] font-sans font-bold balance"
            style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.3rem)", lineHeight: 1.15, fontStretch: "118%" }}
          >
            A city this curious deserves a stage this serious.
          </p>
        </div>
      </section>

      {/* WHAT IS TEDX: two columns, the licence explained plainly. */}
      <section className="st-wrap pt-2">
        <div className="st-t st-k grid gap-5 px-6 py-9 md:grid-cols-[1fr_1.4fr] md:gap-16 md:px-10 md:py-14">
          <h2 className="text-[32px] text-white md:text-[44px]">What is a TEDx event?</h2>
          <div>
            <p className="text-[16px] leading-[1.65] text-white/85 md:text-[17px]">
              In the spirit of <strong className="font-semibold text-white">ideas worth spreading</strong>,
              TEDx is a programme of local, self-organised events that bring people
              together to share a TED-like experience. At a TEDx event, TED Talks
              video and live speakers combine to spark deep discussion and
              connection. These local, self-organised events are branded TEDx,
              where <em>x = independently organised TED event</em>.
            </p>
            <p className="mt-4 text-[16px] leading-[1.65] text-white/85 md:text-[17px]">
              The TED Conference provides general guidance for the TEDx programme,
              but individual TEDx events, like ours, are self-organised. TEDxNewy
              is operated under licence from TED by {ORG.legalName},
              and rebranded from TEDxCooksHill in 2026.
            </p>
            <a
              href="https://www.ted.com/about/programs-initiatives/tedx-program"
              target="_blank"
              rel="noreferrer"
              className="st-btn st-w mt-6 w-full sm:w-auto"
            >
              Learn more about TEDx
              <GoArrow />
            </a>
          </div>
        </div>
      </section>

      {/* TIMELINE: driven by the CMS, so it stops going stale. */}
      <section className="st-wrap pt-20 max-[700px]:pt-10">
        <h2 className="st-big mb-8 max-[700px]:mb-5">From one night a year to a season.</h2>
        <ol className="grid list-none gap-2">
          {timeline.map((e) => {
            const upcoming = Date.parse(e.startsAt as string) >= now;
            const year = (e.startsAt as string).slice(0, 4);
            const href = e.linkUrl ?? `/events/${e.slug}`;
            return (
              <li key={e.id}>
                <Link
                  href={href}
                  className="st-t st-g group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-4 md:grid-cols-[120px_1fr_auto] md:gap-x-8 md:px-10 md:py-6"
                >
                  <span
                    className="font-sans text-[26px] font-bold leading-none text-black md:text-[30px]"
                    style={{ fontStretch: "118%" }}
                  >
                    {year}
                  </span>
                  <span className="col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1">
                    <span className="block font-sans text-[19px] font-bold leading-[1.25] text-black group-hover:text-[#e62b1e]">
                      {e.title}
                      <GoArrow />
                    </span>
                    <span className="mt-1 block text-[16px] leading-[1.4] text-[#555]">
                      {KIND_LABEL[e.kind] ?? e.kind}
                      {e.venue ? ` · ${e.venue}` : ""}
                    </span>
                  </span>
                  <span
                    className={
                      "col-start-2 row-start-1 justify-self-end rounded-[6px] px-3 py-1 text-[14px] font-semibold md:col-start-3 " +
                      (upcoming ? "bg-[#e62b1e] text-white" : "bg-white text-[#555]")
                    }
                  >
                    {upcoming ? "Next" : "Staged"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* PARTICIPATE: the shared three ways in. No visible heading here. */}
      <GetInvolved hideHeading />
    </>
  );
}

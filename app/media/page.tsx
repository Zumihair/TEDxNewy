import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import PageHero from "@/components/PageHero";
import PhotoFill from "@/components/PhotoFill";
import { getEvents, getPhotosForEvent, type EventPhoto } from "@/lib/cms-content";
import { ORG } from "@/lib/data";
import { CopyButton, LogoCards, Swatch } from "./MediaKit";

export const revalidate = 60;

export const metadata = {
  alternates: { canonical: "/media" },
  title: "TEDx Newcastle media kit: logos and photos · TEDxNewy",
  description:
    "TEDxNewy media kit: logos, colours, photos, a ready to use description and social handles for anyone working with our Newcastle TEDx events.",
};

const DESCRIPTION = `TEDxNewy is an independently licensed TED event based in Newcastle, on Awabakal and Worimi Country. Formerly TEDxCooksHill, it is run entirely by volunteers, aiming to promote ideas worth spreading. TEDxNewy stages talks, salons and community events that bring Novocastrians together around ideas that matter.`;

const HASHTAGS = ["#TEDxNewy", "#IdeasChangeEverything", "#Newcastle"];

/**
 * Preferred thumbnails for galleries whose first photos show the old
 * TEDxCooksHill branding (Reframe 2025 was staged under that name). Matched
 * as a substring of the thumbnail URL; anything not found falls back to the
 * gallery's own order.
 */
const PREFERRED_THUMBS: Record<string, string[]> = {
  "reframe-2025": ["_036_thumb", "_038_thumb", "_044_thumb"],
};

function pickThumbs(slug: string, photos: EventPhoto[]): EventPhoto[] {
  const picked: EventPhoto[] = [];
  for (const needle of PREFERRED_THUMBS[slug] ?? []) {
    const hit = photos.find((p) => p.thumbUrl.includes(needle));
    if (hit) picked.push(hit);
  }
  for (const p of photos) {
    if (picked.length >= 3) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked.slice(0, 3);
}

const sub = "text-[24px] text-black md:text-[28px]";
const btnRed = "st-btn st-r gap-2";
const btnBlack = "st-btn st-k gap-2";

export default async function MediaPage() {
  // Every past event that has photos catalogued against it, the same source
  // the homepage gallery row uses, so a newly published gallery shows up here
  // on its own and no card can ever link to an empty (404) gallery.
  const pastEvents = await getEvents({ status: "past" });
  const galleries = (
    await Promise.all(
      pastEvents.map(async (event) => ({
        event,
        photos: await getPhotosForEvent(event.id),
      })),
    )
  ).filter((g) => g.photos.length > 0);

  return (
    <>
      <BreadcrumbJsonLd name="Media" path="/media" />

      <PageHero
        titleTop="Let’s make something together."
        image="/images/media/hero.webp"
        imageAlt="A full house watching a talk at a TEDxNewy event"
        imagePosition="60% 50%"
        intro={
          <>
            Working with TEDxNewy on a collab post, a partnership, a story or
            an event listing? Whatever the event or the season, everything you
            need is on this page: our description, logos, photos and handles.
          </>
        }
        body="If something is missing, email us and we’ll send it over."
      />

      {/* Brand kit */}
      <section className="st-wrap pt-16 md:pt-20">
        <h2 className="st-big mb-8">Brand kit</h2>

        <div className="st-t st-g p-6 md:p-10">
          <h3 className={sub}>Logos</h3>
          <p className="mt-3 text-[16px] leading-[1.65] text-[#222]">
            Please keep the logos clear and unmodified, and don&rsquo;t
            recolour or stretch them. Each file is cropped tight, so it sits
            cleanly in your design. Use the light version on white or cream,
            and the dark version on black or a darkened photo.
          </p>
        </div>
        <LogoCards />

        <div className="mt-2 grid gap-2 lg:grid-cols-2">
          <div className="st-t st-g flex flex-col p-6 md:p-10">
            <h3 className={sub}>About us</h3>
            <p className="mt-3 text-[16px] text-[#444]">
              A short description of TEDxNewy for captions, articles, listings
              and programmes.
            </p>
            <blockquote className="mt-5 rounded-[6px] bg-white p-5 text-[16px] leading-[1.65] text-[#222] md:p-6">
              {DESCRIPTION}
            </blockquote>
            <div className="mt-5 flex flex-wrap gap-2">
              <CopyButton text={DESCRIPTION} label="Copy description" className={btnBlack} />
            </div>
          </div>

          <div className="st-t st-g flex flex-col p-6 md:p-10">
            <h3 className={sub}>Colours and fonts</h3>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <Swatch name="TED Red" hex="#E62B1E" fill="#e62b1e" />
              <Swatch name="Black" hex="#000000" fill="#000000" />
              <Swatch name="White" hex="#FFFFFF" fill="#ffffff" />
            </div>
            <div className="mt-2 rounded-[6px] bg-white p-5 md:p-6">
              <b
                className="block text-[32px] font-bold tracking-[-0.01em]"
                style={{ fontFamily: 'Inter, "Helvetica Neue", Helvetica, Arial, sans-serif' }}
              >
                Inter
              </b>
              <span className="mt-1 block text-[16px] text-[#444]">
                Our preferred font for slides, documents and print. Helvetica is
                also fine.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Event Photos */}
      {galleries.length > 0 && (
        <section className="st-wrap pt-16 md:pt-20">
          <h2 className="st-big">Event Photos</h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#222]">
            Open an event, tap a photo and download it. You&rsquo;re welcome
            to use them in posts you share with us. Please tag{" "}
            <b className="font-semibold">@tedxnewy</b>.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {galleries.map(({ event, photos }) => (
              <Link key={event.id} href={`/events/${event.slug}/gallery`} className="st-t st-g group flex flex-col p-2">
                <div className="grid grid-cols-3 gap-2">
                  {pickThumbs(event.slug, photos).map((p) => (
                    <div key={p.id} className="relative aspect-square overflow-hidden rounded-[6px] bg-white">
                      <PhotoFill src={p.thumbUrl} alt="" sizes="(max-width: 640px) 33vw, 160px" />
                    </div>
                  ))}
                </div>
                <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                  <h3 className="text-[19px] text-black group-hover:text-[#e62b1e]">{event.title}</h3>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[14px] text-[#444]">
                    <span>{event.dateLabel ?? event.shortDate}</span>
                    <ArrowRight className="h-5 w-5 shrink-0 text-[#e62b1e]" strokeWidth={2.25} aria-hidden />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Our socials */}
      <section className="st-wrap pt-16 md:pt-20">
        <h2 className="st-big mb-8">Our socials</h2>
        <div className="grid gap-2 lg:grid-cols-2">
          <div className="st-t st-g p-6 md:p-10">
            <h3 className={sub}>Our handles</h3>
            <ul className="mt-5 grid gap-2">
              <Handle name={ORG.handles.instagram} network="Instagram">
                <InstagramIcon />
              </Handle>
              <Handle name={ORG.handles.linkedin} network="LinkedIn">
                <LinkedInIcon />
              </Handle>
              <Handle name={ORG.handles.tiktok} network="TikTok">
                <TikTokIcon />
              </Handle>
            </ul>
          </div>
          <div className="st-t st-g p-6 md:p-10">
            <h3 className={sub}>Suggested hashtags</h3>
            <div className="mt-5 flex flex-wrap gap-2">
              {HASHTAGS.map((t) => (
                <span key={t} className="rounded-[6px] bg-white px-4 py-3 text-[16px] font-semibold">
                  {t}
                </span>
              ))}
            </div>
            <p className="mt-4 text-[16px] text-[#444]">These are suggestions. Use whichever suit your post.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <CopyButton text={HASHTAGS.join(" ")} label="Copy hashtags" className={btnBlack} />
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="st-wrap py-16 md:py-20">
        <div className="st-t st-k px-6 py-10 md:px-10 md:py-14">
          <h2 className="st-big text-white">Something missing?</h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#d6d6d6]">
            For anything else, email us at {ORG.email}. We aim to reply within
            two business days.
          </p>
          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <a href={`mailto:${ORG.email}?subject=Media`} className={btnRed}>
              <Mail className="h-4 w-4" strokeWidth={2} />
              Email us
            </a>
            <Link href="/contact" className="st-btn st-w gap-2">
              Contact form
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Handle({
  name,
  network,
  children,
}: {
  name: string;
  network: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 rounded-[6px] bg-white px-4 py-3.5">
      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[6px] bg-[#000000] text-white">
        {children}
      </span>
      <div>
        <b className="block text-[16px] font-semibold">{name}</b>
        <small className="text-[14px] text-[#555]">{network}</small>
      </div>
    </li>
  );
}

function InstagramIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
    </svg>
  );
}

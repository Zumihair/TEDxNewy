/**
 * Building blocks for Salon and event recap pages. Every recap should read:
 * PageHero, EventVideo, EventIntro, then EventSections, closing with an
 * EventCallout. Use these rather than hand-rolling spacing on a page.
 */
import Link from "next/link";
import { ArrowRight, Images } from "lucide-react";
import PhotoFill from "@/components/PhotoFill";
import "./event.css";

/** Looping banner video, one tile gap (8px) under the hero. */
export function EventVideo({ name }: { name: string }) {
  return (
    <section className="ev-video st-wrap pt-2">
      <div className="st-t aspect-[16/9] w-full bg-black">
        <video
          src={`/video/${name}.mp4`}
          poster={`/video/${name}-poster.jpg`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </section>
  );
}

export type EventDetail = {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
};

/** Fact tiles (date, time, venue, format), then the heading and intro copy. */
export function EventIntro({
  details,
  title,
  children,
}: {
  details: EventDetail[];
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="st-wrap ev-sec">
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {details.map(({ Icon, label, value }) => (
          <li key={label} className="st-t st-g flex flex-col items-start gap-2 p-4 sm:flex-row sm:gap-4 sm:p-6">
            <Icon className="mt-1 h-5 w-5 shrink-0 text-[#e62b1e]" strokeWidth={2} />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#555]">{label}</div>
              <div className="mt-1 text-[16px] font-bold leading-[1.3] text-black sm:text-[18px]">{value}</div>
            </div>
          </li>
        ))}
      </ul>
      <h2 className="ev-h2 mt-10 md:mt-14">{title}</h2>
      <div className="ev-lede space-y-4">{children}</div>
    </section>
  );
}

/** A standard page section with heading and optional intro line. */
export function EventSection({
  title,
  intro,
  children,
}: {
  title?: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="st-wrap ev-sec">
      {title && <h2 className="ev-h2">{title}</h2>}
      {intro && <p className="ev-lede">{intro}</p>}
      {children && <div className={title ? "ev-body" : ""}>{children}</div>}
    </section>
  );
}

/** Wide establishing photo with its caption in a black tile underneath. */
export function PhotoBand({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="grid gap-2">
      <div className="st-t aspect-[16/10] w-full bg-[#f1f1f1] sm:aspect-[21/9]">
        <PhotoFill src={src} alt={alt} sizes="100vw" hoverZoom={false} />
      </div>
      <figcaption className="st-t st-k px-6 py-5 text-[16px] font-semibold leading-[1.45] md:px-10 md:text-[20px]">
        {caption}
      </figcaption>
    </figure>
  );
}

/** Photos side by side: swipe on phones, a grid from sm up. Names optional. */
export function PhotoRow({
  items,
  columns = 3,
}: {
  items: { src: string; alt: string; caption?: string }[];
  columns?: 2 | 3;
}) {
  return (
    <div
      className={`ev-scroller flex snap-x snap-mandatory gap-2 overflow-x-auto sm:grid sm:overflow-visible ${columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}
    >
      {items.map((m) => (
        <figure key={m.src} className="w-[80%] shrink-0 snap-start sm:w-auto">
          <div className="st-t aspect-[4/3] w-full bg-[#f1f1f1]">
            <PhotoFill src={m.src} alt={m.alt} sizes="(min-width: 640px) 50vw, 80vw" hoverZoom={false} />
          </div>
          {m.caption && (
            <figcaption className="mt-3 text-[16px] leading-[1.5] text-[#444]">{m.caption}</figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

/** Hand-picked photo numbers per event, chosen for variety: stage, audience,
 *  conversation and detail rather than six shots of the foyer. */
const TEASER_PICKS: Record<string, string[]> = {
  "signal-2026": ["102", "252", "095", "031", "064", "283"],
  "youth-futures-lab": ["027", "018", "044", "001", "035", "011"],
  "newcastle-2050-salon": ["066", "068", "045", "018", "065", "001"],
  "60-second-talk-night": ["039", "019", "070", "002", "045", "066"],
  "reframe-2025": ["034", "106", "044", "017", "002", "102"],
};

type TeaserPhoto = { id: string | number; thumbUrl: string };

/** The picks that still exist, topped up with an even spread of the rest. */
function teaserPhotos(href: string, photos: TeaserPhoto[]) {
  const picks = TEASER_PICKS[href.split("/")[2] ?? ""] ?? [];
  const chosen = picks
    .map((n) => photos.find((p) => p.thumbUrl.includes(`_${n}_thumb`)))
    .filter((p): p is TeaserPhoto => Boolean(p));
  const rest = photos.filter((p) => !chosen.includes(p));
  const need = Math.min(6 - chosen.length, rest.length);
  for (let i = 0; i < need; i++) chosen.push(rest[Math.floor(((i + 0.5) * rest.length) / need)]);
  return chosen;
}

/** Six thumbnails and the way through to the full gallery. */
export function GalleryTeaser({
  title,
  intro,
  href,
  photos,
}: {
  title: string;
  intro?: string;
  href: string;
  photos: TeaserPhoto[];
}) {
  return (
    <EventSection title={title} intro={intro}>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
        {teaserPhotos(href, photos).map((photo) => (
          <div key={photo.id} className="st-t aspect-square bg-[#f1f1f1]">
            <PhotoFill src={photo.thumbUrl} alt="" sizes="(min-width: 768px) 16vw, 33vw" hoverZoom={false} />
          </div>
        ))}
      </div>
      <Link href={href} className="st-btn st-r mt-6 w-full gap-2 sm:mt-8 sm:w-auto">
        <Images className="h-4 w-4" strokeWidth={2.25} />
        See the full gallery
        <span className="text-white/80">
          ({photos.length} photo{photos.length === 1 ? "" : "s"})
        </span>
      </Link>
    </EventSection>
  );
}

export type EventPartner = {
  name: string;
  label: string;
  url: string;
  logo: string;
  /** Tailwind size classes that even out each logo's optical weight. */
  logoClass: string;
};

/** Logo tiles, each linking to the partner's site, with the tier underneath. */
export function PartnerLogos({ partners }: { partners: EventPartner[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {partners.map((p) => (
        <a
          key={p.name}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="st-t st-g flex min-h-[220px] flex-col items-center p-6 text-center"
        >
          <span className="flex flex-1 items-center justify-center py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.logo} alt={p.name} className={`h-auto max-w-full ${p.logoClass}`} />
          </span>
          <span className="flex items-center gap-1.5 text-[16px] font-bold text-black">
            {p.label}
            <ArrowRight className="h-4 w-4 text-[#e62b1e]" strokeWidth={2.25} />
          </span>
        </a>
      ))}
    </div>
  );
}

/** Closing tile: what comes next (report, coming soon, subscribe). */
export function EventCallout({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <section className="st-wrap ev-sec">
      <div className="st-t st-g flex flex-col items-start gap-8 p-6 md:p-12">
        <div>
          <h2 className="ev-h2">{title}</h2>
          <p className="ev-lede">{body}</p>
        </div>
        <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
          {children}
        </div>
      </div>
    </section>
  );
}

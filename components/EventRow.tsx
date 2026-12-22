import Link from "next/link";
import type { ReactNode } from "react";
import PhotoFill from "./PhotoFill";
import PhotoPending from "./PhotoPending";
import type { Motif } from "@/lib/programme-motif";
import "./event-rows.css";

type Props = {
  href: string;
  external?: boolean;
  image?: string;
  imageAlt?: string;
  imageGradient?: string;
  /** Programme motif drawn on the photo-pending panel. */
  motif?: Motif;
  label?: string;
  labelAccent?: "red" | "neutral";
  title: string;
  meta?: string;
  description?: string;
  linkLabel?: string;
};

/**
 * One event as a tile pair: a clean photo and a solid tile with the date,
 * title and one line. Sit rows inside an `.ev-list` so sides and colours
 * alternate.
 */
export default function EventRow({
  href,
  external,
  image,
  imageAlt,
  motif,
  label,
  title,
  meta,
  description,
  linkLabel = "Read more",
}: Props) {
  const innerProps = external
    ? { target: "_blank" as const, rel: "noreferrer" as const }
    : {};

  return (
    <Link href={href} {...innerProps} className="ev-row ev-card group">
      <div className="st-t ev-ph ev-card-ph relative">
        {image ? (
          <PhotoFill
            src={image}
            alt={imageAlt ?? title}
            sizes="(max-width: 700px) 100vw, 62vw"
            hoverZoom
          />
        ) : (
          <PhotoPending title={title} motif={motif} />
        )}
      </div>

      <div className="st-t st-info ev-info ev-card-body">
        {(meta || label) && <div className="st-d ev-card-date">{meta || label}</div>}
        <h3>{title}</h3>
        {description && <p className="ev-card-more text-[16px] leading-[1.5]">{description}</p>}
        <div className="st-go ev-card-more underline-offset-4 group-hover:underline">{linkLabel}</div>
      </div>
    </Link>
  );
}

/** Black title area, matching the talk library's. */
export function EventsTitle({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="ev-title st-top bg-black">
      <div className="st-lib">
        <div className="st-wrap flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <h1 className="min-w-0 text-white">{title}</h1>
          <p className="max-w-[560px] text-[16px] leading-[1.6] text-[#cfcfcf]">{children}</p>
        </div>
      </div>
    </header>
  );
}

/** Closing "what's next" tile on the salons and signature pages. */
export function EventsNext({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="st-wrap pb-20">
      <div className="st-t st-g p-6 md:p-10">
        <h2 className="text-[34px] leading-[1.05] md:text-[44px]">{title}</h2>
        <p className="mt-4 max-w-[620px] text-[16px] leading-[1.6]">{children}</p>
        <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row">
          <Link href="/subscribe" className="st-btn st-r">
            Subscribe to find out when
          </Link>
          <Link href="/events" className="st-btn st-o">
            See all events
          </Link>
        </div>
      </div>
    </section>
  );
}

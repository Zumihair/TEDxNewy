import Link from "next/link";
import PhotoFill from "./PhotoFill";
import PhotoPending from "./PhotoPending";
import type { Motif } from "@/lib/programme-motif";

type Props = {
  href: string;
  external?: boolean;
  image?: string;
  imageAlt?: string;
  imageGradient?: string;
  /** Programme motif drawn on the photo-pending panel. */
  motif?: Motif;
  /** Date or kicker line shown above the title (e.g. "30 April 2026"). */
  date: string;
  title: string;
  /** Optional theme/event-line shown below the title (e.g. "TEDxCooksHill"). */
  subtitle?: string;
  /** CTA label below — defaults to "View Event". */
  cta?: string;
};

/** Past event card: clean photo tile over a solid tile with date and title. */
export default function PastEventCard({
  href,
  external,
  image,
  imageAlt,
  motif,
  imageGradient = "#000000",
  date,
  title,
  subtitle,
  cta = "View Event",
}: Props) {
  const linkProps = external
    ? { target: "_blank" as const, rel: "noreferrer" as const }
    : {};

  return (
    <Link
      href={href}
      {...linkProps}
      className="group flex h-full flex-col"
    >
      <div
        className="st-t relative aspect-[4/3] w-full"
        style={{ background: imageGradient }}
      >
        {image ? (
          <PhotoFill
            src={image}
            alt={imageAlt ?? title}
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <PhotoPending title={title} motif={motif} />
        )}
      </div>
      <div className="st-t st-g mt-2 flex flex-1 flex-col p-6 text-black">
        <div className="text-[16px] font-semibold">{date}</div>
        <h3 className="mt-3 text-[26px] leading-[1.1]">{title}</h3>
        {subtitle && <div className="mt-2 text-[16px]">{subtitle}</div>}
        <div className="mt-auto pt-5 text-[16px] font-bold underline-offset-4 group-hover:underline">
          {cta}
        </div>
      </div>
    </Link>
  );
}

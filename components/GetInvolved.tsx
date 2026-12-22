import Link from "next/link";
import PhotoFill from "@/components/PhotoFill";
import GoArrow from "@/components/home/GoArrow";
import { PARTICIPATE_PHOTOS } from "@/lib/participate-photos";

/**
 * The one "get involved" block: speaker, volunteer, partner. Used wherever a
 * page promotes involvement, so it looks and reads the same everywhere. Each
 * way in is a single tappable card, photo and text joined. On phones the three
 * stack with the photo beside the text.
 */
const WAYS = [
  {
    href: "/speak",
    tone: "st-g",
    photo: PARTICIPATE_PHOTOS.speak,
    title: "Nominate a speaker",
    body: "Know someone with an idea worth spreading? We'd love to hear about them.",
    cta: "Nominate",
  },
  {
    href: "/volunteer",
    tone: "st-r",
    photo: PARTICIPATE_PHOTOS.volunteer,
    // The team shot is too wide for the narrow phone thumbnail.
    thumb: { src: "/images/participate/volunteer-steps.webp", position: "center 25%" },
    title: "Volunteer",
    body: "Join the crew in red. No experience needed, just curiosity and a bit of reliability.",
    cta: "Join the crew",
  },
  {
    href: "/partner",
    tone: "st-k",
    photo: PARTICIPATE_PHOTOS.partner,
    title: "Partner with us",
    body: "Back the speakers, the stage and the next generation of Newcastle storytellers.",
    cta: "Partner with us",
  },
] as const;

export default function GetInvolved({
  hideHeading = false,
  exclude,
  className = "st-sec",
}: {
  /** Keeps the heading for screen readers only. */
  hideHeading?: boolean;
  /** Drop the card for the page you are already on. */
  exclude?: "/speak" | "/volunteer" | "/partner";
  /** Vertical spacing for the section; side padding comes from st-wrap. */
  className?: string;
}) {
  const ways = WAYS.filter((w) => w.href !== exclude);
  return (
    <section className={`st-wrap ${className}`} aria-labelledby="get-involved">
      <h2 id="get-involved" className={hideHeading ? "sr-only" : "st-big mb-8 max-[700px]:mb-5"}>
        Get involved
      </h2>
      <ul className={`grid list-none gap-2 ${ways.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {ways.map((w) => (
          <li key={w.href}>
            <Link href={w.href} className={`st-t group flex h-full md:flex-col ${w.tone}`}>
              <div className="relative w-[104px] shrink-0 overflow-hidden bg-[#f1f1f1] md:aspect-[4/3] md:w-full">
                <PhotoFill
                  src={w.photo.src}
                  alt=""
                  sizes="(max-width: 767px) 104px, 33vw"
                  objectPosition={w.photo.position}
                  className={"thumb" in w ? "max-md:hidden" : undefined}
                />
                {"thumb" in w && (
                  <PhotoFill
                    src={w.thumb.src}
                    alt=""
                    sizes="(max-width: 767px) 104px, 1px"
                    objectPosition={w.thumb.position}
                    className="md:hidden"
                  />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-4 md:p-7">
                <h3 className={`text-[20px] md:text-[28px] ${w.tone === "st-g" ? "text-black" : "text-white"}`}>
                  {w.title}
                </h3>
                <p className="mt-2 text-[16px] leading-[1.4] md:leading-[1.55]">{w.body}</p>
                <span className="mt-auto block pt-3 font-bold md:pt-5">
                  {w.cta}
                  <GoArrow />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

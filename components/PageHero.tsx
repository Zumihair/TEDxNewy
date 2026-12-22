import PhotoFill from "@/components/PhotoFill";
import "./event/event.css";

export default function PageHero({
  kicker,
  titleTop,
  titleBottom,
  intro,
  body,
  meta,
  image,
  imageAlt = "",
  imagePosition = "center",
  priority = true,
}: {
  /** Retired: the design system has no kickers. Accepted and ignored. */
  kicker?: string;
  titleTop: React.ReactNode;
  titleBottom?: string;
  intro?: React.ReactNode;
  body?: React.ReactNode;
  meta?: React.ReactNode;
  /** Kept for backwards compatibility; no longer used. */
  accent?: "red" | "amber" | "coast";
  /** Optional photo, shown clean in its own tile beside the title. */
  image?: string;
  imageAlt?: string;
  imagePosition?: string;
  priority?: boolean;
}) {
  return (
    <section className="st-top bg-white">
      <div className="st-wrap">
        <div className={"grid " + (image ? "ph-join lg:grid-cols-2 lg:gap-2" : "")}>
          <div className={"st-t st-k flex min-w-0 flex-col justify-end px-5 py-7 md:px-10 md:py-12 " + (image ? "md:min-h-[340px]" : "")}>
            <h1
              className="isolate font-sans balance"
              style={{ fontSize: "clamp(2.4rem, 4.6vw, 4rem)", lineHeight: 1 }}
            >
              {titleTop}
              {titleBottom && <> {titleBottom}</>}
            </h1>
            {intro && <p className="mt-5 text-[16px] leading-[1.6] text-[#d6d6d6] md:text-[17px]">{intro}</p>}
            {body && <p className="mt-4 text-[16px] leading-[1.6] text-[#d6d6d6] md:text-[17px]">{body}</p>}
            {meta && <div className="mt-5 md:mt-7">{meta}</div>}
          </div>
          {image && (
            <div className="st-t h-[230px] bg-[#f1f1f1] md:h-auto md:min-h-[340px]">
              <PhotoFill
                src={image}
                alt={imageAlt}
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority={priority}
                hoverZoom={false}
                objectPosition={imagePosition}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import TalkThumb from "@/components/TalkThumb";
import type { Talk } from "@/lib/data";
import { getTalkThumbs } from "@/lib/talk-thumbs";

/**
 * The "Watch" grid of talk videos on an event page: YouTube thumbnail, title
 * and speaker, each opening the talk on YouTube. Shared by the generic event
 * pages (app/events/[slug]) and the bespoke Signal page, so both stay alike.
 */
export default async function EventTalkGrid({
  talks,
  phoneHidden = [],
}: {
  talks: Talk[];
  /** Speakers whose talk is left off the phone list to keep it short. */
  phoneHidden?: string[];
}) {
  const thumbs = await getTalkThumbs(talks.map((t) => t.youtubeId));
  return (
    <ul className="grid grid-cols-1 gap-x-2 gap-y-2 sm:grid-cols-2 sm:gap-y-8 lg:grid-cols-3">
      {talks.map((t) => (
        <li
          key={t.id}
          className={phoneHidden.some((n) => t.speaker.includes(n)) ? "max-sm:hidden" : undefined}
        >
          <a
            href={`https://www.youtube.com/watch?v=${t.youtubeId}`}
            target="_blank"
            rel="noreferrer"
            className="group block max-sm:grid max-sm:grid-cols-[132px_minmax(0,1fr)] max-sm:items-center max-sm:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e62b1e]"
          >
            <TalkThumb thumb={thumbs[t.youtubeId]} />
            <div className="sm:mt-3">
              <div className="text-[16px] font-bold leading-tight sm:text-[18px] text-[#000] group-hover:text-[#e62b1e]">
                {t.title}
              </div>
              <div className="mt-1 text-[14px] text-[#5c5c5c] sm:mt-1.5 sm:text-[16px]">{t.speaker}</div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

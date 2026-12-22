import TalkThumb from "@/components/TalkThumb";
import type { Talk } from "@/lib/data";
import { getTalkThumbs } from "@/lib/talk-thumbs";

/**
 * The "Watch" grid of talk videos on an event page: YouTube thumbnail, title
 * and speaker, each opening the talk on YouTube. Shared by the generic event
 * pages (app/events/[slug]) and the bespoke Signal page, so both stay alike.
 */
export default async function EventTalkGrid({ talks }: { talks: Talk[] }) {
  const thumbs = await getTalkThumbs(talks.map((t) => t.youtubeId));
  return (
    <ul className="mt-10 grid grid-cols-1 gap-x-2 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {talks.map((t) => (
        <li key={t.id}>
          <a
            href={`https://www.youtube.com/watch?v=${t.youtubeId}`}
            target="_blank"
            rel="noreferrer"
            className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e62b1e]"
          >
            <TalkThumb thumb={thumbs[t.youtubeId]} />
            <div className="mt-3">
              <div className="text-[18px] font-bold leading-tight text-[#000] group-hover:text-[#e62b1e]">
                {t.title}
              </div>
              <div className="mt-1.5 text-[16px] text-[#5c5c5c]">{t.speaker}</div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

import type { Talk } from "@/lib/data";

/**
 * The "Watch" grid of talk videos on an event page: YouTube thumbnail, title
 * and speaker, each opening the talk on YouTube. Shared by the generic event
 * pages (app/events/[slug]) and the bespoke Signal page, so both stay alike.
 */
export default function EventTalkGrid({ talks }: { talks: Talk[] }) {
  return (
    <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {talks.map((t) => (
        <li key={t.id}>
          <a
            href={`https://www.youtube.com/watch?v=${t.youtubeId}`}
            target="_blank"
            rel="noreferrer"
            className="group block focus-visible:outline-none"
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-md)] bg-[#1a1714]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.ytimg.com/vi/${t.youtubeId}/hqdefault.jpg`}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <div className="mt-4">
              <div className="font-sans text-[16px] font-medium leading-tight tracking-[-0.01em] text-[#000000] group-hover:text-[#b91404]">
                {t.title}
              </div>
              <div className="mt-1 text-[13.5px] text-[#6b6459]">
                {t.speaker}
              </div>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

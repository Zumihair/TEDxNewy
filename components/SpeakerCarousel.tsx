"use client";

import { useRef } from "react";
import CarouselArrows from "@/components/CarouselArrows";
import SpeakerCard from "@/components/SpeakerCard";
import type { Speaker } from "@/lib/data";

/**
 * Horizontal, swipeable speaker lineup for flagship event pages. Swipe on any
 * screen, or use the arrows on the heading line. Sits in the page wrap so its
 * left edge matches the other sections.
 */
export default function SpeakerCarousel({ speakers }: { speakers: Speaker[] }) {
  const trackRef = useRef<HTMLUListElement>(null);

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector("li");
    const step = (card?.clientWidth ?? 240) + 8; // card width + gap
    track.scrollBy({ left: step * direction, behavior: "smooth" });
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h2 className="ev-h2">Speakers</h2>
        <CarouselArrows what="speakers" onStep={scrollByCard} />
      </div>
      <ul
        ref={trackRef}
        className="carousel-scrollbar ev-body -mx-3 flex snap-x snap-mandatory scroll-pl-3 gap-2 overflow-x-auto px-3 pb-2 md:mx-0 md:scroll-pl-0 md:px-0"
      >
        {speakers.map((s) => (
          <li
            key={s.slug}
            className="w-[46vw] shrink-0 snap-start sm:w-[30vw] md:w-[240px]"
          >
            <SpeakerCard speaker={s} />
          </li>
        ))}
      </ul>
    </div>
  );
}

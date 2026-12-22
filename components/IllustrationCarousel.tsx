"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PhotoFill from "@/components/PhotoFill";
import CarouselArrows from "@/components/CarouselArrows";
import ImageViewer from "@/components/ImageViewer";

export type Illustration = { file: string; name: string; topic: string };

/**
 * Horizontal scroll-snap strip of live illustrations. Swipe on phones, drag
 * or trackpad on desktop, plus prev/next buttons. The next card peeks in so
 * it reads as scrollable. Motion is deliberately not gated on
 * prefers-reduced-motion.
 */
export default function IllustrationCarousel({
  items,
  title,
  intro,
}: {
  items: readonly Illustration[];
  title: string;
  intro: React.ReactNode;
}) {
  const [viewing, setViewing] = useState<number | null>(null);
  const ref = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  function step(dir: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("li");
    const w = card ? card.getBoundingClientRect().width + 8 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * w, behavior: "smooth" });
  }

  return (
    <div className="relative">
      <div className="flex items-center justify-between gap-4">
        <h2 className="ev-h2 min-w-0">{title}</h2>
        <CarouselArrows what="illustration" onStep={step} canPrev={canPrev} canNext={canNext} />
      </div>
      <p className="ev-lede">{intro}</p>
      <ul
        ref={ref}
        onScroll={update}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !ref.current) return;
          drag.current = { down: true, x: e.clientX, left: ref.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.down || !ref.current) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 5) d.moved = true;
          if (d.moved) {
            ref.current.style.scrollSnapType = "none";
            ref.current.scrollLeft = d.left - dx;
          }
        }}
        onPointerUp={() => {
          drag.current.down = false;
          if (ref.current) ref.current.style.scrollSnapType = "";
        }}
        onPointerLeave={() => {
          drag.current.down = false;
          if (ref.current) ref.current.style.scrollSnapType = "";
        }}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            drag.current.moved = false;
          }
        }}
        className="carousel-scrollbar ev-body -mx-3 flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-smooth px-3 pb-2 md:mx-0 md:cursor-grab md:px-0"
        style={{ scrollPaddingLeft: 12 }}
        aria-label="Live illustrations from Signal"
      >
        {items.map((item, i) => (
          <li
            key={item.file}
            className="w-[82%] shrink-0 snap-start md:w-[calc((100%-16px)/2.25)]"
          >
            <button
              type="button"
              onClick={() => setViewing(i)}
              aria-label={`Open the illustration of ${item.name}'s talk`}
              className="block w-full cursor-zoom-in"
            >
              <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-md)] bg-[#f1f1f1]">
                <PhotoFill
                  src={`/images/signal-illustrations/${item.file}.jpg`}
                  alt={`Live illustration of ${item.name}'s talk: ${item.topic.toLowerCase()}`}
                  sizes="(min-width: 1100px) 480px, (min-width: 768px) 45vw, 82vw"
                  hoverZoom={false}
                />
              </div>
            </button>
            <div className="mt-3 text-[18px] font-bold text-black">
              {item.name}
            </div>
            <p className="mt-1 text-[16px] leading-[1.55] text-[#222]">{item.topic}</p>
          </li>
        ))}
      </ul>
      {viewing !== null && (
        <ImageViewer
          label="Live illustration"
          images={items.map((item) => ({
            src: `/images/signal-illustrations/${item.file}.jpg`,
            alt: `Live illustration of ${item.name}'s talk: ${item.topic.toLowerCase()}`,
            title: item.name,
          }))}
          index={viewing}
          onIndex={setViewing}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
}

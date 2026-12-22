"use client";

import { useEffect, useRef, useState } from "react";
import {
  Route,
  Sofa,
  Wifi,
  ShieldCheck,
  PiggyBank,
  GraduationCap,
  HeartHandshake,
  UtensilsCrossed,
  Palette,
  Rocket,
} from "lucide-react";

/** Icons are looked up by key: a Server Component page can't pass components in. */
const ICONS = {
  route: Route,
  sofa: Sofa,
  wifi: Wifi,
  shield: ShieldCheck,
  piggyBank: PiggyBank,
  graduationCap: GraduationCap,
  heartHandshake: HeartHandshake,
  utensils: UtensilsCrossed,
  palette: Palette,
  rocket: Rocket,
} as const;

export type QuestionItem = {
  icon: keyof typeof ICONS;
  title: string;
  question: string;
};

/**
 * Every question on screen at once in a tile grid (4 across on desktop, one
 * on phones). A red highlight walks the tiles while the grid is in view;
 * tapping or pointing at a tile moves it there.
 */
export default function QuestionTiles({
  items,
  heading,
  description,
}: {
  items: QuestionItem[];
  heading: string;
  description: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => setActive((a) => (a + 1) % items.length), 2600);
    return () => clearInterval(id);
  }, [inView, items.length]);

  return (
    <div ref={ref} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <div className="st-t st-k flex flex-col justify-end p-6 md:p-8 lg:col-span-2">
        <h2 className="ev-h2 text-white">{heading}</h2>
        <p className="mt-4 text-[16px] leading-[1.6] text-[#d6d6d6] md:text-[18px]">{description}</p>
      </div>
      {items.map((item, i) => {
        const Icon = ICONS[item.icon];
        const on = i === active;
        return (
          <article
            key={item.title}
            onClick={() => setActive(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            className={`st-t flex flex-col p-6 transition-colors duration-500 md:p-7 lg:min-h-[320px] ${on ? "bg-[#e62b1e] text-white" : "bg-[#f1f1f1] text-black"}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[34px] font-bold leading-none" style={{ fontStretch: "120%" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <Icon className="h-7 w-7" strokeWidth={1.75} />
            </div>
            <h3 className="mt-6 font-sans text-[22px] lg:mt-auto lg:pt-6">{item.title}</h3>
            <p className="mt-3 text-[16px] leading-[1.55] md:text-[17px]">{item.question}</p>
          </article>
        );
      })}
    </div>
  );
}

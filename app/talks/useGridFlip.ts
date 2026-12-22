"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

type Box = { x: number; y: number; w: number; out: boolean };

const MOVE = { duration: 450, easing: "cubic-bezier(.22,.8,.26,1)" };
const FADE = 280;

/**
 * FLIP for a filterable grid. Every tile stays mounted; hidden ones carry
 * data-out. When `key` changes, leaving tiles fade where they were, staying
 * tiles glide to their new places and arriving tiles fade in. A change made
 * mid-flight carries on from wherever each tile currently is.
 */
export function useGridFlip(key: string) {
  const grid = useRef<HTMLUListElement | null>(null);
  const boxes = useRef(new Map<string, Box>());
  const height = useRef(0);

  const measure = useCallback(() => {
    const ul = grid.current;
    if (!ul) return;
    for (const el of Array.from(ul.children) as HTMLElement[]) {
      boxes.current.set(el.dataset.id!, {
        x: el.offsetLeft,
        y: el.offsetTop,
        w: el.offsetWidth,
        out: el.hasAttribute("data-out"),
      });
    }
    height.current = ul.offsetHeight;
  }, []);

  useLayoutEffect(() => {
    const ul = grid.current;
    if (!ul) return;
    if (boxes.current.size === 0) return measure();
    const items = Array.from(ul.children) as HTMLElement[];

    // Where each tile looks to be right now, before anything is reset.
    const liveHeight = ul.getAnimations().length
      ? parseFloat(getComputedStyle(ul).height)
      : height.current;
    const from = items.map((el) => {
      const box = boxes.current.get(el.dataset.id!);
      const seen = Boolean(box && (!box.out || el.hasAttribute("data-leaving")));
      if (!box || !seen) return null;
      const style = getComputedStyle(el);
      const m = style.transform === "none" ? null : new DOMMatrix(style.transform);
      return { x: box.x + (m?.m41 ?? 0), y: box.y + (m?.m42 ?? 0), w: box.w, o: Number(style.opacity) };
    });

    ul.getAnimations().forEach((a) => a.cancel());
    for (const el of items) {
      el.getAnimations().forEach((a) => a.cancel());
      el.removeAttribute("data-leaving");
      el.style.left = el.style.top = el.style.width = "";
    }
    measure();

    items.forEach((el, i) => {
      const was = from[i];
      const now = boxes.current.get(el.dataset.id!)!;
      if (now.out) {
        if (!was) return;
        el.setAttribute("data-leaving", "");
        Object.assign(el.style, { left: `${was.x}px`, top: `${was.y}px`, width: `${was.w}px` });
        // Keep its box, so a quick second change can pick it up from here.
        boxes.current.set(el.dataset.id!, { ...was, out: true });
        el.animate([{ opacity: was.o }, { opacity: 0, transform: "scale(.96)" }], {
          duration: FADE,
          easing: "ease",
          fill: "forwards",
        }).onfinish = () => {
          el.removeAttribute("data-leaving");
          el.getAnimations().forEach((a) => a.cancel());
        };
      } else if (was) {
        const dx = was.x - now.x;
        const dy = was.y - now.y;
        if (dx || dy || was.o < 1) {
          el.animate(
            [
              { transform: `translate(${dx}px, ${dy}px)`, opacity: was.o },
              { transform: "translate(0, 0)", opacity: 1 },
            ],
            MOVE,
          );
        }
      } else {
        el.animate(
          [
            { opacity: 0, transform: "scale(.96)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: FADE + 80, delay: 120, easing: "ease", fill: "backwards" },
        );
      }
    });

    // Ease the grid's height too, so what sits below does not jump.
    if (Math.abs(liveHeight - height.current) > 1) {
      ul.animate([{ height: `${liveHeight}px` }, { height: `${height.current}px` }], MOVE);
    }
  }, [key, measure]);

  // Re-measure after anything that reflows the grid without a filter change.
  useEffect(() => {
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return grid;
}

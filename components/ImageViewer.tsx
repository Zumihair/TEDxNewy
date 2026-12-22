"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Download, Minus, Plus, X } from "lucide-react";
import { popModalOpen, pushModalOpen } from "@/lib/modal-open";
import "./image-viewer.css";

export type ViewerImage = { src: string; alt: string; title?: string; download?: string };

type View = { s: number; x: number; y: number };
const FIT: View = { s: 1, x: 0, y: 0 };
const MAX = 5;

/**
 * Full screen picture viewer shared by the live illustrations and the event
 * galleries. Pinch or double tap to zoom and drag to move on touch; wheel,
 * plus and minus on desktop; swipe or arrows for the next picture. Sized to
 * the visual viewport, with focus kept inside and the page locked behind it.
 */
export default function ImageViewer({
  images,
  index,
  onIndex,
  onClose,
  label,
}: {
  images: ViewerImage[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  label: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState<View>(FIT);
  const viewRef = useRef<View>(FIT);
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ x: 0, y: 0, moved: false, pinched: false, tapAt: 0 });
  const image = images[index];
  const many = images.length > 1;

  /** Keep the zoom in range and the picture from being dragged off screen. */
  const apply = useCallback((next: View) => {
    const stage = stageRef.current;
    const img = imgRef.current;
    const s = Math.min(MAX, Math.max(1, next.s));
    let x = 0;
    let y = 0;
    if (stage && img && s > 1) {
      // offsetWidth is the fitted box; object-fit is not used, so it is the picture.
      const mx = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2);
      const my = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2);
      x = Math.min(mx, Math.max(-mx, next.x));
      y = Math.min(my, Math.max(-my, next.y));
    }
    viewRef.current = { s, x, y };
    setView(viewRef.current);
  }, []);

  /** Zoom so the point under (cx, cy) stays where it is. */
  const zoomAt = useCallback(
    (s: number, cx?: number, cy?: number) => {
      const r = stageRef.current?.getBoundingClientRect();
      if (!r) return;
      const v = viewRef.current;
      const s2 = Math.min(MAX, Math.max(1, s));
      const px = cx === undefined ? 0 : cx - (r.left + r.width / 2);
      const py = cy === undefined ? 0 : cy - (r.top + r.height / 2);
      apply({ s: s2, x: px - ((px - v.x) * s2) / v.s, y: py - ((py - v.y) * s2) / v.s });
    },
    [apply],
  );

  const go = useCallback(
    (d: 1 | -1) => {
      apply(FIT);
      onIndex((index + d + images.length) % images.length);
    },
    [apply, onIndex, index, images.length],
  );

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pushModalOpen();
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prev;
      popModalOpen();
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () => {
      setBox({ top: vv.offsetTop, left: vv.offsetLeft, width: vv.width, height: vv.height });
      apply(viewRef.current);
    };
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, [apply]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && many) go(-1);
      else if (e.key === "ArrowRight" && many) go(1);
      else if (e.key === "+" || e.key === "=") zoomAt(viewRef.current.s * 1.5);
      else if (e.key === "-") zoomAt(viewRef.current.s / 1.5);
      else if (e.key === "Tab") {
        const all = rootRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
        if (!all?.length) return;
        const first = all[0];
        const last = all[all.length - 1];
        const active = document.activeElement;
        const inside = rootRef.current?.contains(active);
        if (e.shiftKey && (active === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, go, zoomAt, many]);

  // Wheel needs a non-passive listener so the page never scrolls or zooms.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(viewRef.current.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [zoomAt, box === null]);

  function down(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (pointers.current.size === 1) {
      g.x = e.clientX;
      g.y = e.clientY;
      g.moved = false;
      g.pinched = false;
    } else g.pinched = true;
  }

  function move(e: React.PointerEvent) {
    const was = pointers.current.get(e.pointerId);
    if (!was) return;
    const now = { x: e.clientX, y: e.clientY };
    const g = gesture.current;
    if (Math.hypot(now.x - g.x, now.y - g.y) > 8) g.moved = true;
    const other = [...pointers.current.entries()].find(([id]) => id !== e.pointerId)?.[1];
    pointers.current.set(e.pointerId, now);
    if (other) {
      const before = Math.hypot(was.x - other.x, was.y - other.y);
      const after = Math.hypot(now.x - other.x, now.y - other.y);
      const mid = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
      if (before > 0) zoomAt((viewRef.current.s * after) / before, mid.x, mid.y);
      const v = viewRef.current;
      apply({ s: v.s, x: v.x + (now.x - was.x) / 2, y: v.y + (now.y - was.y) / 2 });
    } else if (viewRef.current.s > 1) {
      const v = viewRef.current;
      apply({ s: v.s, x: v.x + now.x - was.x, y: v.y + now.y - was.y });
    }
  }

  function up(e: React.PointerEvent) {
    if (!pointers.current.delete(e.pointerId) || pointers.current.size) return;
    const g = gesture.current;
    if (g.pinched || e.type === "pointercancel") return;
    const dx = e.clientX - g.x;
    if (g.moved) {
      if (many && viewRef.current.s === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - g.y))
        go(dx < 0 ? 1 : -1);
      return;
    }
    const t = e.timeStamp;
    if (t - g.tapAt < 320) {
      g.tapAt = 0;
      if (viewRef.current.s > 1) apply(FIT);
      else zoomAt(2.5, e.clientX, e.clientY);
    } else g.tapAt = t;
  }

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${label}, ${index + 1} of ${images.length}`}
      className="iv-root"
      style={box ?? undefined}
    >
      <div className="iv-bar">
        <span className="iv-title">{image.title ?? `${index + 1} of ${images.length}`}</span>
        <button ref={closeRef} type="button" onClick={onClose} className="iv-btn iv-w">
          Close
          <X aria-hidden className="h-5 w-5" strokeWidth={2.5} />
        </button>
      </div>
      <div
        ref={stageRef}
        className="iv-stage"
        data-zoom={view.s.toFixed(2)}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={image.src}
          ref={imgRef}
          src={image.src}
          alt={image.alt}
          draggable={false}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}
        />
      </div>
      <div className="iv-tools">
        {many && (
          <button type="button" onClick={() => go(-1)} aria-label="Previous picture" className="iv-btn">
            <ArrowLeft aria-hidden className="h-5 w-5" />
          </button>
        )}
        <button type="button" onClick={() => zoomAt(viewRef.current.s / 1.5)} disabled={view.s <= 1} aria-label="Zoom out" className="iv-btn">
          <Minus aria-hidden className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => zoomAt(viewRef.current.s * 1.5)} disabled={view.s >= MAX} aria-label="Zoom in" className="iv-btn">
          <Plus aria-hidden className="h-5 w-5" />
        </button>
        <a href={image.download ?? image.src} download aria-label="Download this picture" className="iv-btn">
          <Download aria-hidden className="h-5 w-5" />
        </a>
        {many && (
          <button type="button" onClick={() => go(1)} aria-label="Next picture" className="iv-btn">
            <ArrowRight aria-hidden className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}

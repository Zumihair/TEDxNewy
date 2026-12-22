"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { popModalOpen, pushModalOpen } from "@/lib/modal-open";
import "./modal-shell.css";

type Props = {
  labelledBy: string;
  /** Short line in the top bar, beside the close button. */
  heading: string;
  closeLabel: string;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  children: ReactNode;
};

/**
 * The wide dialog shared by the talk and speaker modals. Sized to the visual
 * viewport, full screen on phones, with the close button always in reach.
 * Escape closes, arrow keys move on, Tab stays inside, and focus goes back to
 * whatever opened it.
 */
export default function ModalShell({
  labelledBy,
  heading,
  closeLabel,
  index,
  total,
  onClose,
  onPrev,
  onNext,
  children,
}: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<{ top: number; height: number } | null>(null);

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
    const sync = () => setView({ top: vv.offsetTop, height: vv.height });
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, []);

  // A new talk or speaker starts at the top.
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
      else if (e.key === "Tab") {
        const all = cardRef.current?.querySelectorAll<HTMLElement>("button, a[href], iframe");
        if (!all?.length) return;
        const first = all[0];
        const last = all[all.length - 1];
        const active = document.activeElement;
        const inside = cardRef.current?.contains(active);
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
  }, [onClose, onPrev, onNext]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className="md-root"
      style={view ? { top: view.top, height: view.height } : undefined}
    >
      <button type="button" tabIndex={-1} aria-label="Close" onClick={onClose} className="md-back" />
      <div ref={cardRef} className="md-card">
        <div className="md-bar">
          <span>{heading}</span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={closeLabel} className="md-close">
            Close
            <X aria-hidden className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>
        <div ref={scrollRef} className="md-scroll">
          {children}
          <div className="md-nav">
            <button type="button" onClick={onPrev}>
              <ArrowLeft aria-hidden className="h-4 w-4" strokeWidth={2.5} />
              Previous
            </button>
            <span>
              {index + 1} of {total}
            </span>
            <button type="button" onClick={onNext}>
              Next
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import ModalShell from "@/components/ModalShell";
import { useSpeakerLineup } from "@/components/SpeakerLineup";
import type { Talk } from "@/lib/data";

type Props = {
  talks: Talk[];
  /** Index into `talks`; null = closed. */
  index: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

// Fallback for talks with no linked event (the static seed in lib/data.ts).
const eventVenue = (year: number) =>
  year === 2025
    ? "Conservatorium of Music · October 2025"
    : year === 2024
    ? "The Playhouse · October 2024"
    : `Newcastle · ${year}`;

export default function TalkModal({
  talks,
  index,
  onClose,
  onPrev,
  onNext,
}: Props) {
  const talk = index !== null ? talks[index] : null;
  const lineup = useSpeakerLineup();

  if (index === null || !talk) return null;
  const slug = talk.speakerSlug;

  return (
    <ModalShell
      labelledBy="talk-modal-title"
      heading={`${talk.event} · ${talk.year}`}
      closeLabel="Close talk"
      index={index}
      total={talks.length}
      onClose={onClose}
      onPrev={onPrev}
      onNext={onNext}
    >
      <div className="md-video">
        <iframe
          key={talk.id}
          src={`https://www.youtube-nocookie.com/embed/${talk.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={`${talk.title} · ${talk.speaker}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>

      <div className="md-tiles">
        <div className="md-tile">
          <h2 id="talk-modal-title">{talk.title}</h2>
          <p className="md-who">{talk.speaker}</p>
          <p className="md-meta">{talk.venueLabel ?? eventVenue(talk.year)}</p>
          {talk.blurb && <p>{talk.blurb}</p>}
        </div>
        <div className="md-tile md-side">
          {/* Opens the speaker's bio in place via the surrounding
              <SpeakerLineup>. Hidden if this speaker isn't in the lineup. */}
          {slug && lineup && (
            <button
              type="button"
              onClick={() => {
                onClose();
                lineup.open(slug);
              }}
              className="st-btn st-k"
            >
              More about the speaker
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            </button>
          )}
          <a
            href={`https://www.youtube.com/watch?v=${talk.youtubeId}`}
            target="_blank"
            rel="noreferrer"
            className="st-btn st-r"
          >
            Open on YouTube
            <ArrowUpRight aria-hidden className="h-4 w-4 shrink-0" strokeWidth={2.5} />
          </a>
        </div>
      </div>
    </ModalShell>
  );
}

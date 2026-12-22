"use client";

import ModalShell from "./ModalShell";
import PhotoFill from "./PhotoFill";
import type { SpeakerWithTalk } from "@/lib/cms-content";

type Props = {
  speakers: SpeakerWithTalk[];
  /** Index into `speakers`; null = closed. */
  index: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
};

const clean = (v: string | undefined) =>
  v && !v.includes("to be added") ? v : "";

export default function SpeakerModal({
  speakers,
  index,
  onClose,
  onPrev,
  onNext,
}: Props) {
  const speaker = index !== null ? speakers[index] : null;

  if (index === null || !speaker) return null;

  const titleClean = clean(speaker.title);
  const bioClean = clean(speaker.blurb);
  const firstName = speaker.name.split(" ")[0];

  const talk = speaker.linkedTalk;
  const talkTitle = talk?.title ?? clean(speaker.talk);
  const talkBlurb = talk?.blurb ?? "";
  const youtubeId = talk?.youtubeId;
  const hasTalk = Boolean(talkTitle || youtubeId);

  const socials = [
    speaker.linkedinUrl
      ? { label: "LinkedIn", href: speaker.linkedinUrl, Icon: LinkedInIcon }
      : null,
    speaker.instagramUrl
      ? { label: "Instagram", href: speaker.instagramUrl, Icon: InstagramIcon }
      : null,
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  return (
    <ModalShell
      labelledBy="speaker-modal-name"
      heading={`${speaker.year} speaker`}
      closeLabel="Close speaker"
      index={index}
      total={speakers.length}
      onClose={onClose}
      onPrev={onPrev}
      onNext={onNext}
    >
      {youtubeId && (
        <div className="md-video">
          <iframe
            key={youtubeId}
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`}
            title={talkTitle || speaker.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      )}

      <div className="md-tiles">
        <div className="md-tile">
          <h2 id="speaker-modal-name">{speaker.name}</h2>
          {titleClean && <p className="md-who">{titleClean}</p>}
          {bioClean && <p>{bioClean}</p>}
          {!hasTalk && !bioClean && (
            <p className="md-meta">
              Talk title and full bio publish alongside the YouTube release.
            </p>
          )}
          {socials.length > 0 && (
            <div className="md-btns">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${speaker.name} on ${label}`}
                  className="st-btn st-k gap-2"
                >
                  <Icon />
                  {label}
                </a>
              ))}
            </div>
          )}
        </div>
        {speaker.image && (
          <div className="md-portrait self-start">
            <PhotoFill
              key={speaker.slug}
              src={speaker.image}
              alt={speaker.name}
              sizes="(max-width:700px) 260px, 360px"
              priority
              hoverZoom={false}
              className="object-center"
            />
          </div>
        )}
      </div>

      {(talkTitle || talkBlurb) && (
        <div className="md-tile">
          {talkTitle && <h3>&ldquo;{talkTitle}&rdquo;</h3>}
          {talkBlurb && <p>{talkBlurb}</p>}
        </div>
      )}
    </ModalShell>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

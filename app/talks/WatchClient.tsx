"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Play, Search, X } from "lucide-react";
import PhotoFill from "@/components/PhotoFill";
import TalkModal from "@/components/TalkModal";
import type { Talk } from "@/lib/data";
import { SUBJECTS, TALK_SUBJECTS, type Subject } from "@/lib/talk-subjects";

// Keeps faces in frame when a portrait is cropped square.
const POSITIONS: Record<string, string> = {
  "jacob-ure": "40% 50%",
  "kelvin-kong": "58% 50%",
  "brittney-saunders": "50% 75%",
  "cameron-lee": "50% 85%",
  "beth-gwalter": "50% 15%",
  "harry-garside": "50% 20%",
  "chloe-mcgovern": "50% 20%",
  "sam-watson": "50% 45%",
  "frank-greeff": "50% 40%",
};

const subjectsOf = (t: Talk): Subject[] =>
  (t.speakerSlug && TALK_SUBJECTS[t.speakerSlug]) || [];

const surname = (name: string) =>
  name.replace(/ (AM|AO|OAM)$/, "").split(" ").pop() ?? name;

export default function WatchClient({
  talks,
  portraits,
}: {
  talks: Talk[];
  /** Speaker slug to portrait URL. */
  portraits: Record<string, string>;
}) {
  // One filter pill per year that has talks, newest first, so a new season's
  // talks get their own filter as soon as they are added in the admin.
  const yearOptions = useMemo(
    () => Array.from(new Set(talks.map((t) => t.year))).sort((a, b) => b - a),
    [talks],
  );
  const isYearOption = (n: number) => yearOptions.includes(n);

  const params = useSearchParams();
  const requested = Number(params.get("year"));

  const [yearFilter, setYearFilter] = useState<number | null>(
    isYearOption(requested) ? requested : null,
  );
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<Subject | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  // React to header links that change ?year= after mount. Next's router
  // intercepts window.history.replaceState (which the ?talk= deep-link sync
  // below uses) and re-fires useSearchParams, so this must only react when
  // the "year" param itself actually changed — otherwise every talk open
  // re-triggers this and immediately closes the modal it just opened.
  const lastYearParam = useRef(params.get("year"));
  useEffect(() => {
    const raw = params.get("year");
    if (raw === lastYearParam.current) return;
    lastYearParam.current = raw;
    const next = Number(raw);
    setYearFilter(isYearOption(next) ? next : null);
    setIndex(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // Newest year first, preserving curated order within a year.
  const ordered = useMemo(
    () => [...talks].sort((a, b) => b.year - a.year),
    [talks],
  );

  // A talk's link slug is its speaker's slug (talks map 1:1 to speakers in
  // practice, same identifier SpeakerLineup already uses for ?speaker=), with
  // the talk's own id as a fallback for the rare one with no linked speaker.
  const talkSlug = (t: Talk) => t.speakerSlug ?? t.id;

  // Deep link: open the talk matching ?talk=<slug> on load. Clears any year/
  // search filter so the target is guaranteed to be in `filtered`, then opens
  // it by its position in `ordered` (== its position in `filtered` once those
  // filters are cleared, since both derive from the same source array in the
  // same order). Runs once on mount; an unknown slug just opens nothing.
  useEffect(() => {
    const slug = params.get("talk");
    if (!slug) return;
    const i = ordered.findIndex((t) => talkSlug(t) === slug);
    if (i < 0) return;
    setYearFilter(null);
    setSubject(null);
    setQuery("");
    setIndex(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ordered.filter((t) => {
      if (yearFilter && t.year !== yearFilter) return false;
      if (subject && !subjectsOf(t).includes(subject)) return false;
      if (!q) return true;
      return [t.title, t.speaker, ...subjectsOf(t)].some((v) =>
        v.toLowerCase().includes(q),
      );
    });
  }, [ordered, yearFilter, subject, query]);

  const byName = useMemo(
    () =>
      [...ordered].sort(
        (a, b) =>
          surname(a.speaker).localeCompare(surname(b.speaker)) ||
          a.speaker.localeCompare(b.speaker),
      ),
    [ordered],
  );

  // Keep the URL in step with whichever talk is open, so the address bar is
  // always a shareable link. replaceState (not push) so closing doesn't leave
  // a back-button trap. Same pattern as SpeakerLineup's ?speaker= sync.
  useEffect(() => {
    const base = window.location.pathname;
    const open = index !== null ? filtered[index] : null;
    const url = open ? `${base}?talk=${talkSlug(open)}` : base;
    window.history.replaceState(null, "", url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, filtered]);

  const close = useCallback(() => setIndex(null), []);
  const prev = useCallback(
    () =>
      setIndex((i) =>
        i === null ? null : (i - 1 + filtered.length) % filtered.length,
      ),
    [filtered.length],
  );
  const next = useCallback(
    () => setIndex((i) => (i === null ? null : (i + 1) % filtered.length)),
    [filtered.length],
  );

  const hasFilters =
    query.trim() !== "" || yearFilter !== null || subject !== null;
  const clearAll = () => {
    setQuery("");
    setYearFilter(null);
    setSubject(null);
    setIndex(null);
  };
  const pickYear = (y: number | null) => {
    setYearFilter(y);
    setIndex(null);
  };
  const openFromIndex = (t: Talk) => {
    clearAll();
    setIndex(ordered.indexOf(t));
  };

  const count = `${filtered.length} ${filtered.length === 1 ? "talk" : "talks"}`;
  const heading = `${count}${yearFilter ? ` from ${yearFilter}` : ""}${
    subject ? ` on ${subject.toLowerCase()}` : ""
  }`;

  return (
    <>
      <section className="st-lib st-top">
        <div className="st-wrap">
          <LibraryTitle />
          <div className="st-search tk-search">
            <Search aria-hidden className="h-6 w-6 shrink-0" strokeWidth={2.4} />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIndex(null);
              }}
              placeholder="Search by speaker, title or idea"
              aria-label="Search talks by speaker, title or subject"
            />
          </div>
          <div className="st-filters" role="group" aria-label="Filter talks">
            <Chip active={yearFilter === null} onClick={() => pickYear(null)}>
              All years <i>{talks.length}</i>
            </Chip>
            {yearOptions.map((y) => (
              <Chip key={y} active={yearFilter === y} onClick={() => pickYear(y)}>
                {y} <i>{talks.filter((t) => t.year === y).length}</i>
              </Chip>
            ))}
            <span className="st-sep" aria-hidden />
            {SUBJECTS.map((x) => (
              <Chip
                key={x}
                active={subject === x}
                onClick={() => {
                  setSubject(subject === x ? null : x);
                  setIndex(null);
                }}
              >
                {x}
              </Chip>
            ))}
          </div>
        </div>
      </section>

      <div className="st-wrap st-res">
        <div className="st-rh flex-wrap gap-x-6">
          <h2 aria-live="polite">{heading}</h2>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-11 items-center gap-1.5 text-[16px] font-bold text-[#e62b1e]"
            >
              <X aria-hidden className="h-4 w-4" strokeWidth={2.5} />
              Clear filter
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="st-t st-g px-6 py-14">
            <h3 className="text-[28px]">No talks match that yet.</h3>
            <p className="mt-3 max-w-[48ch] text-[16px]">
              Try a speaker&rsquo;s name, a word from a title, or another year
              or subject.
            </p>
            <button type="button" onClick={clearAll} className="st-btn st-k mt-6">
              Show all {talks.length} talks
            </button>
          </div>
        ) : (
          <ul className="st-grid">
            {filtered.map((t, i) => {
              const big = i === 0 && filtered.length >= 5;
              const portrait = t.speakerSlug ? portraits[t.speakerSlug] : undefined;
              return (
                <li key={t.id} className={big ? "st-card st-big" : "st-card"}>
                  <button type="button" onClick={() => setIndex(i)} className="tk-card group">
                    <span className="st-t st-ph">
                      <PhotoFill
                        src={
                          portrait ??
                          `https://i.ytimg.com/vi/${t.youtubeId}/maxresdefault.jpg`
                        }
                        alt=""
                        sizes={big ? "(max-width:700px) 100vw, 50vw" : "(max-width:700px) 50vw, 25vw"}
                        objectPosition={
                          portrait ? POSITIONS[t.speakerSlug!] ?? "50% 25%" : "50% 50%"
                        }
                        hoverZoom={Boolean(portrait)}
                        // Thumbnails have words in them, so show the whole frame.
                        className={portrait ? undefined : "!object-contain"}
                      />
                      <span aria-hidden className="tk-play">
                        <Play className="h-5 w-5 fill-current" strokeWidth={0} />
                      </span>
                    </span>
                    <h3>{t.title}</h3>
                    <span className="tk-who">
                      {t.speaker} · {t.year}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-20 border-t-2 border-black pt-10">
          <h2 className="text-[30px]">All talks, speakers A to Z</h2>
          <ul className="tk-az">
            {byName.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => openFromIndex(t)}>
                  <b>{t.speaker}</b>
                  <span>{t.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <TalkModal
        talks={filtered}
        index={index}
        onClose={close}
        onPrev={prev}
        onNext={next}
      />
    </>
  );
}

export function LibraryTitle() {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
      <h1>Talks</h1>
      <p className="max-w-[520px] text-[16px] text-[#cfcfcf]">
        Every TEDxNewy and TEDxCooksHill talk we can share, in one place:{" "}
        <strong>Signal</strong> (2026), <strong>Reframe</strong> (2025) and the
        complete <strong>Beyond Boundaries</strong> (2024) archive.
      </p>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={active ? "st-chip st-on" : "st-chip"}
    >
      {children}
    </button>
  );
}

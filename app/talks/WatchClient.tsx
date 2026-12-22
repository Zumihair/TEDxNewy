"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Search, X } from "lucide-react";
import TalkModal from "@/components/TalkModal";
import TalkThumb from "@/components/TalkThumb";
import type { Talk } from "@/lib/data";
import { SUBJECTS, TALK_SUBJECTS, type Subject } from "@/lib/talk-subjects";
import type { TalkThumbSource } from "@/lib/talk-thumbs";
import { useGridFlip } from "./useGridFlip";

type Sort = "recency" | "alphabetical" | "popularity";

const subjectsOf = (t: Talk): Subject[] =>
  (t.speakerSlug && TALK_SUBJECTS[t.speakerSlug]) || [];

export default function WatchClient({
  talks,
  thumbs,
  popular,
}: {
  talks: Talk[];
  /** YouTube id to thumbnail. */
  thumbs: Record<string, TalkThumbSource>;
  /** Talk ids, most watched first. Null when YouTube counts are unavailable. */
  popular: string[] | null;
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
  const [sort, setSort] = useState<Sort>("recency");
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
    // Our own URL syncing can drop the param; that is not a request to clear.
    if (raw === null) return;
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

  // By talk title, the largest words on each tile, so the grid visibly reads A to Z.
  const byTitle = useMemo(
    () => [...ordered].sort((a, b) => a.title.localeCompare(b.title, "en-AU")),
    [ordered],
  );

  // Every talk in the chosen order. All of them stay in the grid, so filtering
  // only shows and hides tiles and they can glide between positions.
  const sorted = useMemo(() => {
    if (sort === "alphabetical") return byTitle;
    if (sort === "popularity" && popular) {
      return [...ordered].sort((a, b) => popular.indexOf(a.id) - popular.indexOf(b.id));
    }
    return ordered;
  }, [sort, popular, ordered, byTitle]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter((t) => {
      if (yearFilter && t.year !== yearFilter) return false;
      if (subject && !subjectsOf(t).includes(subject)) return false;
      if (!q) return true;
      return [t.title, t.speaker, ...subjectsOf(t)].some((v) =>
        v.toLowerCase().includes(q),
      );
    });
  }, [sorted, yearFilter, subject, query]);

  const shown = useMemo(() => new Set(filtered.map((t) => t.id)), [filtered]);
  const gridRef = useGridFlip(filtered.map((t) => t.id).join(" "));

  // Keep the URL in step with whichever talk is open, so the address bar is
  // always a shareable link. replaceState (not push) so closing doesn't leave
  // a back-button trap. Same pattern as SpeakerLineup's ?speaker= sync.
  useEffect(() => {
    // Only the talk param is ours; leave ?speaker= and the rest alone.
    const url = new URL(window.location.href);
    const open = index !== null ? filtered[index] : null;
    if (open) url.searchParams.set("talk", talkSlug(open));
    else url.searchParams.delete("talk");
    window.history.replaceState(null, "", url.pathname + url.search);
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
          {/* Phones: two native dropdowns. Wider screens: the buttons below. */}
          <div className="tk-selects">
            <label>
              <select
                aria-label="Filter by year"
                value={yearFilter ?? ""}
                onChange={(e) => pickYear(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">All years</option>
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y} ({talks.filter((t) => t.year === y).length})
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className="h-5 w-5" />
            </label>
            <label>
              <select
                aria-label="Filter by subject"
                value={subject ?? ""}
                onChange={(e) => {
                  setSubject((e.target.value || null) as Subject | null);
                  setIndex(null);
                }}
              >
                <option value="">All subjects</option>
                {SUBJECTS.map((x) => (
                  <option key={x} value={x}>
                    {x} ({talks.filter((t) => subjectsOf(t).includes(x)).length})
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className="h-5 w-5" />
            </label>
          </div>
          <div className="st-filters tk-chips" role="group" aria-label="Filter talks">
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

      <div className="st-wrap st-res tk-res">
        <div className="st-rh flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex flex-wrap items-center gap-x-6">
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
          <div className="tk-sort" role="group" aria-label="Sort talks">
            <span>Sort by</span>
            {(["recency", "alphabetical", "popularity"] as const)
              .filter((s) => s !== "popularity" || popular)
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sort === s}
                  onClick={() => {
                    setSort(s);
                    setIndex(null);
                  }}
                >
                  {s === "alphabetical" ? "Title A to Z" : s[0].toUpperCase() + s.slice(1)}
                </button>
              ))}
          </div>
        </div>

        <ul ref={gridRef} className="tk-grid">
          {sorted.map((t, n) => (
            <li
              key={t.id}
              data-id={t.id}
              data-out={shown.has(t.id) ? undefined : ""}
              className="tk-item"
            >
              {/* A real link so search engines can follow each talk; a plain click opens it here. */}
              <a
                href={`/talks?talk=${talkSlug(t)}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  setIndex(filtered.indexOf(t));
                }}
                className="tk-card"
              >
                <TalkThumb thumb={thumbs[t.youtubeId]} eager={n < 3} />
                <h3>{t.title}</h3>
                <span className="tk-who">
                  {t.speaker} · {t.year}
                </span>
              </a>
            </li>
          ))}
        </ul>

        {filtered.length === 0 && (
          <div className="st-t st-g tk-none px-6 py-14">
            <h3 className="text-[28px]">No talks match that yet.</h3>
            <p className="mt-3 max-w-[48ch] text-[16px]">
              Try a speaker&rsquo;s name, a word from a title, or another year
              or subject.
            </p>
            <button type="button" onClick={clearAll} className="st-btn st-k mt-6">
              Show all {talks.length} talks
            </button>
          </div>
        )}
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
  return <h1>Talks</h1>;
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

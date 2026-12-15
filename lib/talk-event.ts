/**
 * Which event a talk belongs to, for labels and the year filter.
 *
 * Talks link to their event through `cms_talks.event_id`. The old `year` and
 * `event` text columns predate the events table and only know 2024 (Beyond
 * Boundaries) and 2025 (Reframe), so a 2026 Signal talk saved through the
 * admin form still carries `2025` / `Reframe` there. Everything that shows a
 * talk's year or event name reads it from the linked event instead, and only
 * falls back to the old columns for a talk with no event linked.
 */

/** Embed the linked event when selecting from `cms_talks`. */
export const TALK_SELECT_WITH_EVENT =
  "*, linked_event:cms_events(title, starts_at, date_label, venue)";

export type LinkedEventRow = {
  title: string | null;
  starts_at: string | null;
  date_label: string | null;
  venue: string | null;
} | null;

/** Year of an event from its start date, or the first 20xx in its date label. */
export function eventYear(
  startsAt: string | null | undefined,
  dateLabel: string | null | undefined,
): number | null {
  if (startsAt) {
    const y = new Date(startsAt).getFullYear();
    if (!Number.isNaN(y)) return y;
  }
  if (dateLabel) {
    const m = dateLabel.match(/(20\d{2})/);
    if (m) return Number(m[1]);
  }
  return null;
}

export type TalkEventInfo = {
  year: number;
  event: string;
  /** "Venue · date" for the talk modal, when the event has both. */
  venueLabel?: string;
};

/**
 * Resolve a talk row's year, event name and venue line. Prefers the linked
 * event; uses the legacy `year` / `event` columns when there is none (or when
 * the event row can't be read, for example a draft event hidden from anon).
 */
export function talkEventInfo(row: {
  year: number;
  event: string;
  linked_event?: LinkedEventRow | LinkedEventRow[];
}): TalkEventInfo {
  const ev = Array.isArray(row.linked_event)
    ? (row.linked_event[0] ?? null)
    : (row.linked_event ?? null);
  const year = (ev && eventYear(ev.starts_at, ev.date_label)) || row.year;
  const event = ev?.title?.trim() || row.event;
  const venueLabel =
    ev?.venue && ev?.date_label ? `${ev.venue} · ${ev.date_label}` : undefined;
  return { year, event, venueLabel };
}

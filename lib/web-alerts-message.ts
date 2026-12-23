/**
 * Pure message builders for the #web-alerts Slack channel (no I/O, no
 * server-only, so they can be unit tested with `node scripts/web-alerts-test.mts`).
 *
 * Content rule (Will, 2026-12-23): the alert carries EVERY submitted field in
 * the form's order (empty fields skipped), including free text, then an
 * "Open in admin" link. Honeypots, Turnstile tokens and internal ids never
 * reach here: the fields come from the admin email template, which only lists
 * real answers.
 *
 * Slack limits handled: a section text is capped at 3000 chars, so fields are
 * packed into sections of at most SECTION_MAX and long values are split across
 * sections; a message holds at most 50 blocks; an absurdly long value is cut
 * with a "see admin for the rest" note.
 */

export type AlertField = { label: string; value: string };

export type WebAlertInput = {
  /** Admin email subject, e.g. "New speaker nomination: Jane Doe". */
  subject: string;
  /** Admin email plain text, used only if `fields` is absent. */
  text: string;
  /** Every submitted field, in form order. */
  fields?: AlertField[];
  /** Explicit admin link, when the caller has one. */
  url?: string;
};

export type SlackBlocksPayload = {
  text: string;
  blocks: Array<Record<string, unknown>>;
};

const SECTION_MAX = 2800; // Slack hard limit is 3000 per section text
const VALUE_MAX = 10000; // one value longer than this is cut
const TOTAL_MAX = 30000; // whole message budget
const MAX_BLOCKS = 48;
const TRUNC_NOTE = "… (truncated, see admin for the rest)";

/** Slack mrkdwn needs & < > escaped. */
function esc(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Fallback when no structured fields are supplied: read every row and long block from the email text. */
export function fieldsFromText(text: string): AlertField[] {
  const lines = text.split("\n");
  const out: AlertField[] = [];
  const first = lines.findIndex((l) => l.trim() === "");
  if (first < 0) return out;
  let i = first + 1;
  // Rows: "Label: value" until a blank line.
  for (; i < lines.length && lines[i].trim() !== ""; i++) {
    const m = /^([^:]{1,60}):\s+(.+)$/.exec(lines[i]);
    if (m) out.push({ label: m[1].trim(), value: m[2].trim() });
  }
  // Long blocks: blank line, "Label:", then text until the next blank line or the admin link.
  while (i < lines.length) {
    const head = /^(.{1,200}):$/.exec(lines[i].trim());
    if (head && lines[i].trim() !== "" && !/^open in admin/i.test(lines[i])) {
      const body: string[] = [];
      for (i++; i < lines.length; i++) {
        if (/^Open in admin:/i.test(lines[i])) break;
        const next = lines[i + 1] ?? "";
        if (lines[i].trim() === "" && /^.{1,200}:$/.test(next.trim())) break;
        body.push(lines[i]);
      }
      const value = body.join("\n").trim();
      if (value) out.push({ label: head[1], value });
    } else {
      i++;
    }
  }
  return out;
}

export function adminLinkFrom(input: WebAlertInput): string | null {
  if (input.url) return input.url;
  const m = /Open in admin:\s*(https?:\/\/\S+)/i.exec(input.text);
  return m ? m[1] : null;
}

function splitLong(s: string, max: number): string[] {
  const parts: string[] = [];
  let rest = s;
  while (rest.length > max) {
    let cut = rest.lastIndexOf("\n", max);
    if (cut < max * 0.5) cut = rest.lastIndexOf(" ", max);
    if (cut < max * 0.5) cut = max;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut).replace(/^\s+/, "");
  }
  parts.push(rest);
  return parts;
}

function fieldLines(fields: AlertField[]): string[] {
  const lines: string[] = [];
  let budget = TOTAL_MAX;
  let truncated = false;
  for (const f of fields) {
    if (!f.value) continue;
    let v = f.value.trim();
    if (!v) continue;
    if (v.length > VALUE_MAX) v = v.slice(0, VALUE_MAX) + TRUNC_NOTE;
    const line = `${f.label}: ${v}`;
    if (budget - line.length < 0) {
      truncated = true;
      break;
    }
    budget -= line.length;
    lines.push(line);
  }
  if (truncated) lines.push(`(Message too long, see admin for the remaining fields.)`);
  return lines;
}

function toBlocks(
  title: string,
  lines: string[],
  link: string | null,
  test: boolean,
): SlackBlocksPayload {
  const head = `${test ? "[TEST] " : ""}${title}`;
  const chunks: string[] = [];
  let cur = `*${esc(head)}*`;
  for (const raw of lines) {
    const pieces = splitLong(esc(raw), SECTION_MAX - 20);
    for (const piece of pieces) {
      if (cur.length + 1 + piece.length > SECTION_MAX) {
        chunks.push(cur);
        cur = piece;
      } else {
        cur += `\n${piece}`;
      }
    }
  }
  chunks.push(cur);
  let blocks: Array<Record<string, unknown>> = chunks.map((t) => ({
    type: "section",
    text: { type: "mrkdwn", text: t },
  }));
  const tail: Array<Record<string, unknown>> = link
    ? [{ type: "context", elements: [{ type: "mrkdwn", text: `<${link}|Open in admin>` }] }]
    : [];
  if (blocks.length + tail.length > MAX_BLOCKS) {
    blocks = blocks.slice(0, MAX_BLOCKS - 1 - tail.length);
    blocks.push({
      type: "section",
      text: { type: "mrkdwn", text: "(Message too long, see admin for the rest.)" },
    });
  }
  return { text: head, blocks: [...blocks, ...tail] };
}

export function buildFormAlert(
  input: WebAlertInput,
  opts: { test?: boolean } = {},
): SlackBlocksPayload {
  const fields =
    input.fields && input.fields.length ? input.fields : fieldsFromText(input.text);
  return toBlocks(input.subject, fieldLines(fields), adminLinkFrom(input), Boolean(opts.test));
}

export type TicketSale = {
  buyerName: string;
  /** e.g. [{ name: "Standard", quantity: 2 }] */
  items: { name: string; quantity: number }[];
  eventName?: string;
  /** Total sold so far and capacity, when known. */
  sold?: number | null;
  capacity?: number | null;
  /** Admin tickets link. */
  url?: string;
};

export function buildTicketSaleAlert(
  sale: TicketSale,
  opts: { test?: boolean } = {},
): SlackBlocksPayload {
  const what = sale.items
    .filter((i) => i.quantity > 0)
    .map((i) => `${i.quantity} x ${i.name}`)
    .join(", ");
  const title = `Ticket sale: ${what || "tickets"}, ${sale.buyerName}`;
  const lines: string[] = [];
  if (sale.eventName) lines.push(`Event: ${sale.eventName}`);
  if (sale.sold != null) {
    lines.push(
      sale.capacity
        ? `Total sold: ${sale.sold} of ${sale.capacity}`
        : `Total sold: ${sale.sold}`,
    );
  }
  return toBlocks(title, lines, sale.url ?? null, Boolean(opts.test));
}

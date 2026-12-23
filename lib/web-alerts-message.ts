/**
 * Pure message builders for the #web-alerts Slack channel (no I/O, no
 * server-only, so they can be unit tested with `node scripts/web-alerts-test.mts`).
 *
 * Privacy rules (kept deliberately strict):
 *  - Title is the same subject line the admin email already uses.
 *  - At most 4 short "Label: value" lines, taken from the structured fields
 *    of the admin email, never the free-text blocks (messages, ideas,
 *    answers), which can hold anything, including details about children.
 *  - Contact details (email, phone, address, DOB, parent or guardian) are
 *    dropped. People follow the admin link for the full submission.
 */

export type WebAlertInput = {
  /** Admin email subject, e.g. "New speaker nomination: Jane Doe". */
  subject: string;
  /** Admin email plain text (intro, blank line, "Label: value" rows, ...). */
  text: string;
  /** Explicit admin link, when the caller has one. */
  url?: string;
};

export type SlackBlocksPayload = {
  text: string;
  blocks: Array<Record<string, unknown>>;
};

const MAX_LINES = 4;
const MAX_VALUE = 80;
const PRIVATE_LABEL =
  /e-?mail|phone|mobile|address|post ?code|dob|birth|parent|guardian|password|card|payment/i;
// "Label: value" rows are short labels; free text never starts like this.
const ROW = /^([A-Za-z][A-Za-z0-9 '()/&.-]{0,29}):\s+(.+)$/;

function clip(v: string): string {
  const one = v.replace(/\s+/g, " ").trim();
  return one.length > MAX_VALUE ? `${one.slice(0, MAX_VALUE - 1)}…` : one;
}

/** Slack mrkdwn needs & < > escaped. */
function esc(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function pickKeyLines(text: string): string[] {
  const lines = text.split("\n");
  // Rows sit after the first blank line; stop at the next blank line so the
  // free-text blocks ("The idea:", "Message:") are never read.
  const start = lines.findIndex((l) => l.trim() === "");
  if (start < 0) return [];
  const out: string[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "") break;
    const m = ROW.exec(line);
    if (!m) continue;
    const [, label, value] = m;
    if (PRIVATE_LABEL.test(label)) continue;
    if (/^https?:\/\//i.test(value) && /open in admin/i.test(label)) continue;
    out.push(`${label}: ${clip(value)}`);
    if (out.length >= MAX_LINES) break;
  }
  return out;
}

export function adminLinkFrom(input: WebAlertInput): string | null {
  if (input.url) return input.url;
  const m = /Open in admin:\s*(https?:\/\/\S+)/i.exec(input.text);
  return m ? m[1] : null;
}

function toBlocks(
  title: string,
  lines: string[],
  link: string | null,
  test: boolean,
): SlackBlocksPayload {
  const head = `${test ? "[TEST] " : ""}${title}`;
  const body = lines.map((l) => esc(l)).join("\n");
  const blocks: Array<Record<string, unknown>> = [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*${esc(head)}*${body ? `\n${body}` : ""}`,
      },
    },
  ];
  if (link) {
    blocks.push({
      type: "context",
      elements: [{ type: "mrkdwn", text: `<${link}|Open in admin>` }],
    });
  }
  return { text: head, blocks };
}

export function buildFormAlert(
  input: WebAlertInput,
  opts: { test?: boolean } = {},
): SlackBlocksPayload {
  return toBlocks(
    input.subject,
    pickKeyLines(input.text),
    adminLinkFrom(input),
    Boolean(opts.test),
  );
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
  if (sale.eventName) lines.push(`Event: ${clip(sale.eventName)}`);
  if (sale.sold != null) {
    lines.push(
      sale.capacity
        ? `Total sold: ${sale.sold} of ${sale.capacity}`
        : `Total sold: ${sale.sold}`,
    );
  }
  return toBlocks(title, lines, sale.url ?? null, Boolean(opts.test));
}

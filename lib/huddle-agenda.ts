/**
 * Huddle agenda: builds the branded one page agenda PDF (headless Chromium,
 * same approach as the event report PDF) and emails it to the team an hour
 * before the huddle. The email body is one line; the PDF carries the details.
 * Plain text, Australian spelling, no dashes.
 */
import "server-only";
import { HUDDLE_TZ, longWhen } from "@/lib/huddle-dates";
import { getResendFrom } from "@/lib/email-notify";

export type AgendaItem = { text: string; userName: string };

const RED = "#E62B1E";
const LOGO_URL = "https://tedxnewy.com.au/brand/tedxnewy-black.png";
const MIN_ROWS = 8; // blank rows pad the table so people can write notes

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function dateLine(startsAtIso: string): string {
  return new Date(startsAtIso).toLocaleDateString("en-AU", {
    timeZone: HUDDLE_TZ, weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

function timeLine(startsAtIso: string): string {
  return new Date(startsAtIso)
    .toLocaleTimeString("en-AU", { timeZone: HUDDLE_TZ, hour: "numeric", minute: "2-digit", hour12: true })
    .replace(/\s?(am|pm)/i, (s) => s.trim().toLowerCase());
}

/** "this morning", "this afternoon" or "tonight", for a meeting later the same Sydney day. */
export function dayPart(startsAtIso: string): string {
  const h = Number(
    new Date(startsAtIso).toLocaleString("en-AU", { timeZone: HUDDLE_TZ, hour: "numeric", hour12: false }),
  );
  if (h < 12) return "this morning";
  if (h < 17) return "this afternoon";
  return "tonight";
}

export function agendaHtml(input: { startsAtIso: string; huddleLink: string; items: AgendaItem[]; isTest: boolean }): string {
  const { startsAtIso, huddleLink, items, isTest } = input;
  const rows = items.map((it, i) => `<tr><td class="n">${i + 1}</td><td>${esc(it.text)}</td><td>${esc(it.userName)}</td></tr>`);
  while (rows.length < MIN_ROWS) rows.push(`<tr class="blank"><td class="n"></td><td></td><td></td></tr>`);
  return `<!doctype html><html><head><meta charset="utf-8"><title>TEDxNewy Team Huddle Agenda</title>
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Arial, Helvetica, sans-serif; color: #000; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 296mm; padding: 15mm 18mm; position: relative; overflow: hidden; }
img.logo { height: 10mm; display: block; }
h1 { color: #000; font-size: 22pt; font-weight: bold; margin-top: 10pt; }
.date { font-size: 13pt; font-weight: bold; margin: 2pt 0 14pt; }
.meta { font-size: 10.5pt; margin-bottom: 14pt; }
.meta b { color: #4D4D4D; }
.meta a { color: #000; }
h2 { color: ${RED}; font-size: 14pt; margin: 18pt 0 8pt; }
table { width: 100%; border-collapse: collapse; font-size: 10.5pt; }
th { background: ${RED}; color: #fff; text-align: left; padding: 6pt 7pt; border: 1px solid #999; }
td { padding: 6pt 7pt; border: 1px solid #999; vertical-align: top; }
td.n { width: 8mm; text-align: center; }
tr.blank td { height: 10mm; }
th:nth-child(1) { width: 8mm; } th:nth-child(3) { width: 48mm; }
.foot { font-size: 8pt; color: #8C8C8C; }
.pagefoot { position: absolute; left: 18mm; right: 18mm; bottom: 10mm; border-top: 1px solid #E6E6E6; padding-top: 3mm; }
</style></head><body><div class="page">
<img class="logo" src="${LOGO_URL}" alt="TEDxNewy">
<h1>${isTest ? "TEST: " : ""}Team Huddle</h1>
<div class="date">${esc(dateLine(startsAtIso))}</div>
<div class="meta"><b>Time:</b> ${esc(timeLine(startsAtIso))}</div>
<div class="meta"><b>Location:</b> Slack huddle in #team-meetings, <a href="${esc(huddleLink)}">${esc(huddleLink)}</a></div>
<h2>Agenda</h2>
<table><thead><tr><th>#</th><th>Item</th><th>Raised by</th></tr></thead><tbody>${rows.join("")}</tbody></table>
${items.length ? "" : `<p class="foot" style="font-size:10pt;color:#4D4D4D;margin-top:10pt">No items were added in Slack. Bring anything you would like to raise on the night.</p>`}
<div class="pagefoot foot">TEDxNewy, Newcastle Ideas Network Limited. This independent TEDx event is operated under licence from TED.</div>
</div></body></html>`;
}

async function renderPdf(html: string): Promise<Buffer> {
  const puppeteer = await import("puppeteer-core");
  let executablePath = process.env.CHROME_EXECUTABLE_PATH;
  let args: string[] = ["--no-sandbox", "--disable-setuid-sandbox"];
  if (!executablePath) {
    const chromium = (await import("@sparticuz/chromium")).default;
    executablePath = await chromium.executablePath();
    args = chromium.args;
  }
  const browser = await puppeteer.launch({ args, executablePath, headless: true, defaultViewport: { width: 794, height: 1123, deviceScaleFactor: 2 } });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load", timeout: 30_000 });
    await page.waitForNetworkIdle({ idleTime: 400, timeout: 15_000 }).catch(() => {});
    const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

export async function buildAgendaPdf(input: { startsAtIso: string; huddleLink: string; items: AgendaItem[]; isTest: boolean }): Promise<Buffer> {
  return renderPdf(agendaHtml(input));
}

/** Emails the agenda PDF to everyone (recipients in Bcc, one message per 45). Returns true if every send was accepted. */
export async function emailAgenda(input: {
  recipients: string[];
  startsAtIso: string;
  huddleLink: string;
  items: AgendaItem[];
  isTest: boolean;
  replyTo: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !input.recipients.length) return false;
  const pdf = await buildAgendaPdf(input);
  const from = getResendFrom();
  const part = dayPart(input.startsAtIso);
  const tag = input.isTest ? "TEST: " : "";
  const subject = `${tag}TEDxNewy Team Huddle agenda: ${longWhen(input.startsAtIso)}`;
  const text = `Hi Team,\n\nPlease find the attached agenda for ${part === "tonight" ? "tonight's" : `${part}'s`} Team Huddle.\n\n~ TEDxNewy Meeting Bot`;
  const html = `<p>Hi Team,</p><p>Please find the attached agenda for ${part === "tonight" ? "tonight&rsquo;s" : `${part}&rsquo;s`} Team Huddle.</p><p>~ TEDxNewy Meeting Bot</p>`;
  const filename = `TEDxNewy Team Huddle Agenda - ${new Date(input.startsAtIso).toLocaleDateString("en-AU", { timeZone: HUDDLE_TZ, day: "numeric", month: "long", year: "numeric" })}.pdf`;
  let allOk = true;
  const CHUNK = 45;
  for (let i = 0; i < input.recipients.length; i += CHUNK) {
    const chunk = input.recipients.slice(i, i + CHUNK);
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from, to: [input.replyTo], bcc: chunk, reply_to: input.replyTo, subject, text, html,
          attachments: [{ filename, content: pdf.toString("base64") }],
        }),
      });
      if (!res.ok) { allOk = false; console.error(`[huddle-agenda] resend ${res.status}: ${await res.text().catch(() => "")}`); }
    } catch (err) {
      allOk = false;
      console.error("[huddle-agenda] resend failed", err instanceof Error ? err.name : "error");
    }
  }
  return allOk;
}

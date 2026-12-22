/**
 * /llms.txt (llmstxt.org format): a plain summary of the site for AI systems,
 * built from the CMS so events and talks stay current without edits here.
 */
import { byDateAscending, eventHref, getEvents, getTalks, type CmsEvent } from "@/lib/cms-content";
import type { Talk } from "@/lib/data";
import { absoluteUrl, SITE } from "@/lib/seo";

export const revalidate = 3600;

const INTRO = `# TEDxNewy

> TEDxNewy is an independently licensed TED event in Newcastle, New South Wales, Australia, on Awabakal and Worimi Country. It is run by volunteers through Newcastle Ideas Network Limited under licence from TED, and was formerly called TEDxCooksHill.

TEDxNewy runs a flagship day of talks (Signature events) and smaller Salons. The 2026 season has finished. A 2027 season is planned and no dates have been announced yet.
`;

const PAGES: [name: string, path: string, note: string][] = [
  ["Home", "/", "overview and latest news"],
  ["Talks", "/talks", "every published TEDxNewy and TEDxCooksHill talk on video"],
  ["Events", "/events", "past and upcoming events"],
  ["Signal 2026", "/signal", "recap of the 2026 flagship event"],
  ["Signature events", "/signature", "the flagship main stage, year by year"],
  ["Salons", "/salons", "smaller single theme events"],
  ["Mission", "/mission", "who TEDxNewy is and why it exists"],
  ["Team", "/team", "the volunteers behind TEDxNewy"],
  ["Partners", "/sponsors", "organisations that support TEDxNewy"],
  ["Partner with us", "/partner", "partnership enquiries"],
  ["Nominate a speaker", "/speak", "how to put a speaker forward"],
  ["Volunteer", "/volunteer", "open roles and how to help"],
  ["Subscribe", "/subscribe", "email list for new talks and event announcements"],
  ["Media", "/media", "logos, photos, description and social handles"],
  ["Contact", "/contact", "general enquiries"],
];

const link = (name: string, path: string, note?: string) =>
  `- [${name.replace(/[[\]]/g, "")}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

function eventLine(e: CmsEvent) {
  return link(e.title, eventHref(e), [e.dateLabel, e.venue].filter(Boolean).join(", "));
}

function talkLine(t: Talk) {
  return link(t.title, `/talks?talk=${encodeURIComponent(t.speakerSlug ?? t.id)}`, `${t.speaker}, ${t.event} ${t.year}`);
}

export async function GET() {
  const sections = [INTRO, `## Key pages\n\n${PAGES.map((p) => link(...p)).join("\n")}\n`];
  try {
    const [events, talks] = await Promise.all([getEvents(), getTalks()]);
    if (events.length) {
      sections.push(`## Events\n\n${[...events].sort(byDateAscending).reverse().map(eventLine).join("\n")}\n`);
    }
    if (talks.length) sections.push(`## Talks\n\n${talks.map(talkLine).join("\n")}\n`);
  } catch (err) {
    // The page list above still publishes if the CMS can't be read.
    console.error("[llms.txt]", err);
  }
  sections.push(`## Optional

${link("Sitemap", "/sitemap.xml")}
${link("Instagram", "https://instagram.com/tedxnewy")}
${link("LinkedIn", "https://www.linkedin.com/company/tedxnewy")}
${link("Facebook", "https://www.facebook.com/tedxnewy")}
${link("TikTok", "https://tiktok.com/@tedxnewy")}

Contact: hello@tedxnewy.com.au
`);
  return new Response(sections.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

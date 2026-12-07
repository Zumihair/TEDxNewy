import { NextResponse, type NextRequest } from "next/server";
import { openPoll, processHuddles, huddleConfigured } from "@/lib/huddle";
import { emailAgenda } from "@/lib/huddle-agenda";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Manual trigger for the huddle bot, protected by CRON_SECRET like the other
 * cron routes. The real schedule rides on /api/cron/newsletter (every 5
 * agenda email), so this is only for testing and nudging.
 *
 *   ?action=test-open   open a clearly labelled TEST poll now (invites only the organiser)
 *   ?action=open        open next month's real poll now
 *   ?action=sweep       run the sweep once
 *   ?action=test-agenda email a sample agenda PDF to the organiser only
 */
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  // CRON_SECRET, or an optional short-lived HUDDLE_TEST_TOKEN for manual tests.
  const ok = [process.env.CRON_SECRET, process.env.HUDDLE_TEST_TOKEN].some((s) => s && auth === `Bearer ${s}`);
  if (!ok) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!huddleConfigured()) return NextResponse.json({ error: "huddle bot not configured" }, { status: 503 });
  const action = req.nextUrl.searchParams.get("action") ?? "sweep";
  if (action === "test-open") return NextResponse.json(await openPoll({ isTest: true }));
  if (action === "test-agenda") {
    const owner = process.env.HUDDLE_OWNER_EMAIL ?? "will@tedxnewy.com.au";
    const sent = await emailAgenda({
      recipients: [owner], replyTo: owner, isTest: true, huddleLink: process.env.HUDDLE_LINK ?? "",
      startsAtIso: new Date(Date.now() + 3600000).toISOString(),
      items: [{ text: "Sample agenda item", userName: "Will Berry" }, { text: "Another sample item", userName: "Jake Hoppe" }],
    });
    return NextResponse.json({ sent });
  }
  if (action === "open") return NextResponse.json(await openPoll());
  return NextResponse.json(await processHuddles());
}

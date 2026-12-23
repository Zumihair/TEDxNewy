/**
 * Posts website alerts (form submissions, ticket sales) to #web-alerts via a
 * Slack Incoming Webhook. Same contract as lib/slack-notify.ts: never throws,
 * never hangs (5s timeout), never logs the URL (the URL is the secret), and a
 * no-op while SLACK_WEB_ALERTS_WEBHOOK_URL is unset.
 *
 * The old email-forward feeds (#notify-web-form) keep running in parallel.
 */
import "server-only";
import {
  buildFormAlert,
  buildTicketSaleAlert,
  type SlackBlocksPayload,
  type TicketSale,
  type WebAlertInput,
} from "@/lib/web-alerts-message";

const TIMEOUT_MS = 5000;

export function webAlertsConfigured(): boolean {
  return Boolean(process.env.SLACK_WEB_ALERTS_WEBHOOK_URL?.trim());
}

async function post(payload: SlackBlocksPayload): Promise<boolean> {
  const url = process.env.SLACK_WEB_ALERTS_WEBHOOK_URL?.trim();
  if (!url) return false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, unfurl_links: false, unfurl_media: false }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[web-alerts] post failed: HTTP ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(
      `[web-alerts] post failed: ${err instanceof Error ? err.name : "error"}`,
    );
    return false;
  }
}

/** Called by sendFormNotification for every form route. */
export async function sendFormWebAlert(input: WebAlertInput): Promise<boolean> {
  if (!webAlertsConfigured()) return false;
  return post(buildFormAlert(input));
}

/**
 * Ticket sale alert. Nothing on the site calls this yet: the Humanitix API is
 * read only and there is no webhook route (see CLAUDE.md "#web-alerts"). Wire
 * it to whatever trigger is chosen (a polling cron comparing sold counts, or a
 * Humanitix integration that can call a route).
 */
export async function sendTicketSaleWebAlert(
  sale: TicketSale,
  opts: { test?: boolean } = {},
): Promise<boolean> {
  if (!webAlertsConfigured()) return false;
  return post(buildTicketSaleAlert(sale, opts));
}

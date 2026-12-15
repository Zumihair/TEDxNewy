import TalksSpeakersNav from "./TalksSpeakersNav";
import { requireFullAdmin } from "@/lib/cms-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { youtubeApiKey } from "@/lib/youtube";
import { PageHeader } from "../ui";
import AddRecordButton from "../AddRecordButton";
import { getEventOptions } from "../events/options";
import TalksTable from "./TalksTable";
import TalkForm from "./TalkForm";
import { createTalk, refreshTalkStatsQuiet } from "./actions";
import AutoRun from "../AutoRun";
import FlashToast from "../FlashToast";
import { TALK_SELECT_WITH_EVENT, talkEventInfo } from "@/lib/talk-event";

type AdminSupabase = Awaited<ReturnType<typeof getServerSupabase>>;

// Loose row shape: the admin client is untyped, and the event embed is optional.
type TalkRowWithEvent = Parameters<typeof talkEventInfo>[0] & {
  id: string;
  display_order: number | null;
  [key: string]: unknown;
};

/** Talks with their linked event embedded; falls back to a plain select if
 *  the embed errors, so the admin list never goes blank. */
async function selectTalksWithEvent(
  supabase: AdminSupabase,
): Promise<{ data: TalkRowWithEvent[] | null }> {
  const withEvent = await supabase
    .from("cms_talks")
    .select(TALK_SELECT_WITH_EVENT)
    .order("display_order", { ascending: true });
  if (!withEvent.error) return { data: withEvent.data as unknown as TalkRowWithEvent[] };
  console.error("[admin/talks] select with event", withEvent.error);
  const plain = await supabase
    .from("cms_talks")
    .select("*")
    .order("display_order", { ascending: true });
  return { data: plain.data as unknown as TalkRowWithEvent[] | null };
}

export default async function AdminTalksPage({
  searchParams,
}: {
  searchParams: Promise<{
    saved?: string;
    deleted?: string;
    refreshed?: string;
    "refresh-error"?: string;
  }>;
}) {
  await requireFullAdmin();
  const params = await searchParams;
  const { saved, deleted, refreshed } = params;
  const refreshError = params["refresh-error"];
  const supabase = await getServerSupabase();

  const [{ data: talks }, { data: stats }, events, { count: speakerCount }] = await Promise.all([
    selectTalksWithEvent(supabase),
    supabase.from("cms_talk_stats").select("*"),
    getEventOptions(),
    supabase.from("cms_speakers").select("*", { count: "exact", head: true }),
  ]);

  // Splice stats into each talk by talk_id for the table.
  const statsById = new Map(
    (stats ?? []).map((s) => [s.talk_id as string, s]),
  );
  // Year + event name come from the linked event (lib/talk-event.ts), so a
  // Signal talk groups under 2026 even though its legacy columns say 2025.
  const talksWithStats = (talks ?? []).map((t) => {
    const info = talkEventInfo(t);
    return {
      ...t,
      event_year: info.year,
      event_label: info.event,
      view_count: statsById.get(t.id as string)?.view_count as number | null | undefined,
      stats_fetched_at: statsById.get(t.id as string)?.fetched_at as string | null | undefined,
    };
  }).sort(
    (a, b) =>
      b.event_year - a.event_year ||
      (a.display_order ?? 999) - (b.display_order ?? 999),
  );

  const lastFetched = (stats ?? [])
    .map((s) => s.fetched_at as string | null)
    .filter((v): v is string => Boolean(v))
    .sort()
    .at(-1);
  const hasKey = Boolean(youtubeApiKey());

  return (
    <div className="adm-stack">
      <PageHeader
        title="Talks and speakers"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {hasKey && <AutoRun run={refreshTalkStatsQuiet} storageKey="talk-views" label="Updating views" />}
            <AddRecordButton label="Add talk">
              <TalkForm mode="new" initial={{}} events={events} action={createTalk} />
            </AddRecordButton>
          </div>
        }
      />

      <TalksSpeakersNav active="talks" counts={{ talks: talks?.length ?? 0, speakers: speakerCount ?? 0 }} />

      {saved && (
        <FlashToast clear="saved">Saved — changes are live within a minute.</FlashToast>
      )}
      {deleted && <FlashToast clear="deleted">Deleted.</FlashToast>}
      {refreshed && (
        <FlashToast clear="refreshed">
          Refreshed {refreshed} talk{refreshed === "1" ? "" : "s"} from the
          YouTube Data API.
        </FlashToast>
      )}
      {refreshError && (
        <FlashToast tone="error" clear="refresh-error">
          {refreshError}
        </FlashToast>
      )}
      <TalksTable talks={talksWithStats as never} events={events} />
    </div>
  );
}

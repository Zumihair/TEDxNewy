import Link from "next/link";
import { getAdminSupabase } from "@/lib/supabase-admin";
import { confirmUnsubscribe } from "./actions";

export const metadata = {
  title: "Unsubscribe · TEDxNewy",
  robots: { index: false, follow: false },
};

type View = "confirm" | "done" | "already" | "invalid" | "error";

async function resolveView(
  token: string,
  state: string | undefined,
): Promise<View> {
  if (state === "done") return "done";
  if (state === "error") return "error";
  if (!token) return "invalid";
  try {
    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("subscribers")
      .select("unsubscribed_at")
      .eq("unsubscribe_token", token)
      .maybeSingle();
    if (error || !data) return "invalid";
    return data.unsubscribed_at ? "already" : "confirm";
  } catch (err) {
    console.error("[unsubscribe] lookup failed", err);
    return "error";
  }
}

const COPY: Record<View, { title: string; body: string }> = {
  confirm: {
    title: "Unsubscribe?",
    body: "Confirm below and we will stop sending you the TEDxNewy newsletter. You can always resubscribe later.",
  },
  done: {
    title: "You're unsubscribed.",
    body: "You won't receive the TEDxNewy newsletter anymore. Changed your mind? You can resubscribe any time.",
  },
  already: {
    title: "Already unsubscribed.",
    body: "This address is already off the newsletter list. There is nothing more to do.",
  },
  invalid: {
    title: "Link not recognised.",
    body: "This unsubscribe link is invalid or has expired. If you keep getting emails, contact us and we will sort it out.",
  },
  error: {
    title: "Something went wrong.",
    body: "We couldn't process that just now. Please try again in a moment.",
  },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; state?: string }>;
}) {
  const { token = "", state } = await searchParams;
  const view = await resolveView(token, state);
  const c = COPY[view];

  return (
    <section className="st-top bg-white pb-16 max-[700px]:pb-8">
      <div className="st-wrap">
        <div className="st-t st-k flex min-h-[380px] flex-col justify-end px-6 py-10 md:min-h-[480px] md:px-12 md:py-14">
          <h1 className="max-w-[12em] text-[38px] text-white md:text-[68px]">{c.title}</h1>
          <p className="mt-4 max-w-[36em] text-[16px] leading-[1.55] text-white md:mt-6 md:text-[19px]">
            {c.body}
          </p>
          <div className="mt-7 flex flex-col gap-2 min-[701px]:flex-row md:mt-9">
            {view === "confirm" && (
              <form action={confirmUnsubscribe}>
                <input type="hidden" name="token" value={token} />
                <button type="submit" className="st-btn st-r w-full">
                  Unsubscribe me
                </button>
              </form>
            )}
            {(view === "done" || view === "already" || view === "invalid") && (
              <Link href="/subscribe" className="st-btn st-r">
                Resubscribe
              </Link>
            )}
            <Link href="/" className="st-btn st-w">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

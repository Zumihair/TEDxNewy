import Link from "next/link";
import GoArrow from "@/components/home/GoArrow";
import ThanksConversion from "@/components/ThanksConversion";
import { ORG } from "@/lib/data";

export const metadata = {
  title: "Your form submission · TEDxNewy",
  description: "Confirmation of a form sent to TEDxNewy.",
  robots: { index: false, follow: true },
};

// Where "Try again" sends someone when a submission didn't go through, keyed
// by the form's `source`. Falls back to /contact.
const RETRY_PATH: Record<string, string> = {
  subscribe: "/subscribe",
  apply: "/volunteer",
  partner: "/partner",
  contact: "/contact",
  nominate: "/speak",
  "student-speaker": "/student-speaker-competition",
  "talk-night": "/60-second-talk-night",
};

const copy: Record<string, { title: string; body: string }> = {
  subscribe: {
    title: "You're on the list.",
    body: "We'll email you the moment the next event is announced. No spam, no sponsor blasts. Just a heads-up when there's something worth your time.",
  },
  contact: {
    title: "Message received.",
    body: "We're 100% volunteer-run, so it may take us a small amount of time to respond. Thanks for getting in touch.",
  },
  tickets: {
    title: "You're on the list.",
    body: "We'll email you the moment booking opens for the next event. That's a promise. No spam, no sponsor blasts, just the heads-up.",
  },
  nominate: {
    title: "Nomination received.",
    body: "Our curation committee reads every word. You'll hear back within six weeks, yes or no, and we promise never to leave a nomination on read.",
  },
  apply: {
    title: "Application in.",
    body: "We review applications monthly. Someone from the relevant crew will be in touch within four weeks to chat about next steps.",
  },
  partner: {
    title: "Enquiry received.",
    body: "Thanks for getting in touch about our 2027 series. We'll be in touch soon to start the conversation.",
  },
  "youth-futures": {
    title: "EOIs are closed.",
    body: "Expressions of interest for the 2026 Youth Futures Lab have now closed, and selected schools have been contacted directly. Subscribe to hear about the next round first.",
  },
  "student-speaker": {
    title: "Entry received.",
    body: "Thanks for entering the TEDxNewy Student Speaker Competition. We can't wait to watch your talk. Our team reviews every submission and finalists hear back by email. Entries close 6 September 2026.",
  },
  "talk-night": {
    title: "Registration received.",
    body: "Thanks for registering for the 60-Second Talk Night. Spots are limited, so we'll be in touch by email soon to confirm your place and share everything you need for the night.",
  },
};

export default async function ThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ source?: string; status?: string }>;
}) {
  const { source, status } = await searchParams;
  const isError = status === "error";

  const c = isError
    ? {
        title: "Something went wrong.",
        body: `We couldn't process that just now. Please try again in a moment. If it keeps happening, email us at ${ORG.email} and we'll sort it out.`,
      }
    : copy[source ?? ""] ?? {
        title: "Got it.",
        body: "Thanks for getting in touch with TEDxNewy.",
      };

  const retryPath = RETRY_PATH[source ?? ""] ?? "/contact";

  return (
    <section className="st-top bg-white pb-16 max-[700px]:pb-8">
      <ThanksConversion source={source} isError={isError} />
      <div className="st-wrap">
        <div
          className={`st-t ${isError ? "st-k" : "st-r"} flex min-h-[440px] flex-col justify-end px-6 py-10 md:min-h-[560px] md:px-12 md:py-14`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/lockups/TEDxNewy-X-white.svg"
            alt=""
            aria-hidden
            className="st-ghost"
            style={{ width: 620, right: -180, top: -60, opacity: 0.15 }}
          />
          <div className="st-z">
            <h1 className="max-w-[12em] text-[42px] text-white md:text-[76px]">{c.title}</h1>
            <p className="mt-4 max-w-[36em] text-[16px] leading-[1.55] text-white md:mt-6 md:text-[19px]">
              {c.body}
            </p>
            <div className="mt-7 flex flex-col gap-2 min-[701px]:flex-row md:mt-9">
              {isError ? (
                <>
                  <Link href={retryPath} className="st-btn st-r">
                    Try again
                    <GoArrow />
                  </Link>
                  <a href={`mailto:${ORG.email}`} className="st-btn st-w">
                    Email us
                  </a>
                </>
              ) : (
                <>
                  <Link href="/talks" className="st-btn st-k">
                    Watch while you wait
                    <GoArrow />
                  </Link>
                  <Link href="/" className="st-btn st-w">
                    Back to home
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import PhotoFill from "@/components/PhotoFill";
import Link from "next/link";
import { Calendar, Mic, Sparkles } from "lucide-react";
import SubmitLockForm from "@/components/SubmitLockForm";
import CloseButton from "./CloseButton";
import "./subscribe.css";

export const metadata = {
  alternates: { canonical: "/subscribe" },
  title: "Get the next idea first · TEDxNewy",
  description:
    "Subscribe to TEDxNewy. Be first to know when each new talk drops, when tickets go live, and when new events are announced.",
  openGraph: {
    title: "Get the next idea first · TEDxNewy",
    description:
      "Be first to know when each new TEDxNewy talk goes live and when new events are announced.",
  },
};

export default function SubscribePage() {
  return (
    <main className="sb">
      <div className="sb-bar">
        <Link href="/" aria-label="TEDxNewy home" className="flex min-h-[44px] items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/lockups/TEDxNewy-Standard-black.svg"
            alt="TEDxNewy"
            width={1413}
            height={256}
            className="h-[22px] w-auto min-[701px]:h-[26px]"
          />
        </Link>
        <CloseButton />
      </div>

      <div className="sb-grid">
        {/* The sign-up comes first so it is on screen without scrolling. */}
        <div className="st-t st-r sb-join">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/lockups/TEDxNewy-X-white.svg"
            alt=""
            aria-hidden
            className="st-ghost sb-ghost"
          />
          <div className="st-z">
            <h1 className="text-white">Get the next idea first.</h1>
            <p>
              Subscribe and we&rsquo;ll email you the moment each talk lands and
              each new event is announced. No spam, no sponsor blasts.
            </p>
            <SubmitLockForm action="/api/subscribe" method="post" className="st-form">
              <label htmlFor="subscribe-email" className="sr-only">
                Email
              </label>
              <input
                id="subscribe-email"
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                autoComplete="email"
                className="st-input w-full text-black placeholder:text-[#666] focus:outline-none focus:ring-[3px] focus:ring-black"
              />
              <button type="submit" className="st-btn st-k">
                Sign me up
              </button>
            </SubmitLockForm>
            <div className="st-fine">One-tap unsubscribe in every email.</div>
          </div>
        </div>

        {/* Photo and promises read as one card. */}
        <div className="st-t st-k sb-card">
          <div className="sb-photo">
            <PhotoFill
              src="https://ob67nrhuhoyfvgao.public.blob.vercel-storage.com/event-photos/60-second-talk-night/60-second-talk-night_004.webp"
              alt="A TEDxNewy cube at the 60-Second Talk Night"
              sizes="(max-width: 900px) 100vw, 50vw"
              priority
              quality={90}
              hoverZoom={false}
              objectPosition="42% 45%"
            />
          </div>
          <ul className="sb-list">
            <Promise
              icon={<Mic className="h-5 w-5" strokeWidth={2.25} />}
              text="New talks the moment they hit YouTube"
            />
            <Promise
              icon={<Calendar className="h-5 w-5" strokeWidth={2.25} />}
              text="First access when new events are announced"
            />
            <Promise
              icon={<Sparkles className="h-5 w-5" strokeWidth={2.25} />}
              text="Occasional behind-the-scenes from the crew"
            />
          </ul>
        </div>
      </div>
    </main>
  );
}

function Promise({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <li>
      <span className="text-[#e62b1e]" aria-hidden>
        {icon}
      </span>
      <span>{text}</span>
    </li>
  );
}

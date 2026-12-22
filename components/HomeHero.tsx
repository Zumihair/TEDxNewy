import PhotoFill from "@/components/PhotoFill";
import HomeSignup from "@/components/home/HomeSignup";

const HERO_PHOTO =
  "https://ob67nrhuhoyfvgao.public.blob.vercel-storage.com/event-photos/signal-2026/signal-2026_117.webp";

/** The homepage hero between seasons: the house line, a Signal photo and the 2027 sign-up. */
export default function HomeHero({ views }: { views: string }) {
  return (
    <div className="st-top">
      <div className="st-wrap">
        <div className="st-hero">
          <div className="st-t st-k st-h-head">
            <h1 className="text-white">Ideas change everything.</h1>
            <p>
              From Newcastle, our 2026 season closed with a sold-out signature event. Thank you to
              everyone who took part and got involved.
            </p>
          </div>
          <div className="st-t st-g st-stat">
            <b>{views}</b>
            <span>views of our talks, across TED, YouTube and more</span>
          </div>
          <div className="st-t st-ph st-h-ph">
            <PhotoFill
              src={HERO_PHOTO}
              alt="A speaker on stage at Signal, Newcastle Conservatorium of Music, October 2026."
              sizes="(max-width: 700px) 100vw, 36vw"
              priority
              hoverZoom={false}
              objectPosition="47% 40%"
            />
          </div>
          <div id="join" className="st-t st-r st-h-red scroll-mt-24">
            <img
              src="/brand/lockups/TEDxNewy-X-white.svg"
              alt=""
              aria-hidden
              className="st-ghost"
              style={{ width: 600, right: -250, top: -40, opacity: 0.15 }}
            />
            <div className="st-z">
              <h2 className="text-white">2027 is taking shape.</h2>
              <p>More salons, more community events, and our biggest day yet.</p>
              <HomeSignup inputId="home-email" className="st-form" />
              <div className="st-fine">Unsubscribe anytime.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

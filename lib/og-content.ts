import type { OgCard } from "./og-card";

/**
 * The social card photo for every page, in one place. Each
 * `opengraph-image.tsx` looks its page up here and `/dev/og` previews the set.
 * The logo sits in the middle, so pick photos whose faces are in the top third
 * and that have no large lettering of their own. Event pages under
 * `/events/<slug>` use `eventOgCard` below.
 */

export type OgPage = OgCard & { alt: string };

const photo = (event: string, n: number) =>
  `https://ob67nrhuhoyfvgao.public.blob.vercel-storage.com/event-photos/${event}/${event}_${String(n).padStart(3, "0")}.webp`;

/** Label shown in the `/dev/og` preview, purely for grouping the review. */
export type OgGroup =
  | "Main"
  | "Events"
  | "Recaps"
  | "Get involved"
  | "About"
  | "Utility";

export const OG_GROUPS: Record<string, OgGroup> = {
  "/": "Main",
  "/signal": "Main",
  "/signal/links": "Main",
  "/talks": "Main",
  "/events": "Events",
  "/signature": "Events",
  "/salons": "Events",
  "/student-speaker-competition": "Events",
  "/youth-futures-lab": "Recaps",
  "/60-second-talk-night": "Recaps",
  "/newcastle-2050-salon": "Recaps",
  "/partner": "Get involved",
  "/sponsors": "Get involved",
  "/speak": "Get involved",
  "/volunteer": "Get involved",
  "/subscribe": "Get involved",
  "/contact": "Get involved",
  "/mission": "About",
  "/team": "About",
  "/media": "About",
  "/privacy": "Utility",
  "/terms": "Utility",
  "/code-of-conduct": "Utility",
  "/thanks": "Utility",
};

export const OG_PAGES: Record<string, OgPage> = {
  "/": {
    image: photo("signal-2026", 231),
    crop: 0.3,
    alt: "The audience applauding at Signal, with the TEDxNewy logo",
  },
  "/signal": {
    image: photo("signal-2026", 126),
    crop: 0.1,
    alt: "A speaker on stage at Signal, October 2026, with the TEDxNewy logo",
  },
  "/signal/links": {
    image: "/images/signal-authenticity-artwork.webp",
    crop: 0.5,
    alt: "The 2026 TEDxNewy artwork, Authenticity, with the TEDxNewy logo",
  },
  "/talks": {
    image: photo("reframe-2025", 85),
    crop: 0.3,
    alt: "A speaker on the red circle, seen from the audience, with the TEDxNewy logo",
  },
  "/events": {
    image: photo("reframe-2025", 197),
    crop: 0.4,
    alt: "The audience at a TEDxNewy event, with the TEDxNewy logo",
  },
  "/signature": {
    image: photo("signal-2026", 246),
    crop: 0.3,
    alt: "A speaker on the main stage at Signal, with the TEDxNewy logo",
  },
  "/salons": {
    image: photo("60-second-talk-night", 66),
    crop: 0.4,
    logo: "salon",
    alt: "The audience at a TEDxNewy Salon, with the TEDxNewy Salon logo",
  },
  "/student-speaker-competition": {
    image: photo("youth-futures-lab", 50),
    crop: 0.5,
    alt: "Students working at tables at a TEDxNewy event, with the TEDxNewy logo",
  },
  "/youth-futures-lab": {
    image: photo("youth-futures-lab", 27),
    crop: 0.5,
    logo: "salon",
    alt: "Students working in teams at the Youth Futures Lab, with the TEDxNewy Salon logo",
  },
  "/60-second-talk-night": {
    image: photo("60-second-talk-night", 36),
    crop: 0.4,
    logo: "salon",
    alt: "A speaker and audience at the 60-Second Talk Night, with the TEDxNewy Salon logo",
  },
  "/newcastle-2050-salon": {
    image: photo("newcastle-2050-salon", 66),
    crop: 0.3,
    logo: "salon",
    alt: "Guests around a table at Newcastle 2050: What If?, with the TEDxNewy Salon logo",
  },
  "/partner": {
    image: photo("signal-2026", 51),
    crop: 0.2,
    alt: "Guests at a partner activation at Signal, with the TEDxNewy logo",
  },
  "/sponsors": {
    image: photo("signal-2026", 171),
    crop: 0.2,
    alt: "Guests in the foyer at Signal, with the TEDxNewy logo",
  },
  "/speak": {
    image: photo("reframe-2025", 73),
    crop: 0,
    alt: "A speaker on stage at Reframe, with the TEDxNewy logo",
  },
  "/volunteer": {
    image: photo("reframe-2025", 141),
    crop: 0.2,
    alt: "TEDxNewy crew talking backstage, with the TEDxNewy logo",
  },
  "/subscribe": {
    image: photo("60-second-talk-night", 19),
    crop: 0.3,
    alt: "The audience at the 60-Second Talk Night, with the TEDxNewy logo",
  },
  "/contact": {
    image: photo("signal-2026", 31),
    crop: 0.2,
    alt: "Guests chatting at Signal, with the TEDxNewy logo",
  },
  "/mission": {
    image: photo("reframe-2025", 97),
    crop: 0.3,
    alt: "The audience clapping at Reframe, with the TEDxNewy logo",
  },
  "/team": {
    image: photo("signal-2026", 286),
    crop: 0.1,
    alt: "The TEDxNewy team on stage at Signal, with the TEDxNewy logo",
  },
  "/media": {
    image: photo("signal-2026", 136),
    crop: 0.2,
    alt: "An interview being recorded at Signal, with the TEDxNewy logo",
  },
  "/privacy": {
    image: photo("reframe-2025", 69),
    crop: 0.4,
    alt: "The audience at Reframe, with the TEDxNewy logo",
  },
  "/terms": {
    image: photo("reframe-2025", 69),
    crop: 0.4,
    alt: "The audience at Reframe, with the TEDxNewy logo",
  },
  "/code-of-conduct": {
    image: photo("reframe-2025", 69),
    crop: 0.4,
    alt: "The audience at Reframe, with the TEDxNewy logo",
  },
  "/thanks": {
    image: photo("signal-2026", 231),
    crop: 0.3,
    alt: "The audience applauding at Signal, with the TEDxNewy logo",
  },
};

/** Hand-picked photos for events that have their own generated page. */
export const EVENT_OG_IMAGE: Record<string, string> = {
  "reframe-2025": photo("reframe-2025", 77),
};

/** Fallback for any event page with no photo of its own. */
export const EVENT_FALLBACK_IMAGE = OG_PAGES["/events"].image;
